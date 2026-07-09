package com.rentora.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentora.dto.response.GeocodeResultResponse;
import com.rentora.exception.BadRequestException;
import com.rentora.model.GeocodeCache;
import com.rentora.repository.GeocodeCacheRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Server-side proxy for OpenStreetMap Nominatim geocoding. The
 * frontend never calls Nominatim directly — its usage policy requires
 * a proper identifying User-Agent and discourages high-volume direct
 * client calls, and routing through here means the provider could be
 * swapped later (e.g. to Google Places) without touching any frontend
 * code.
 *
 * Every lookup is cache-checked first (see GeocodeCache) — locations
 * essentially never change, so there is no reason to re-hit Nominatim
 * for "Bangalore" or the same rounded GPS coordinate twice.
 *
 * Search quality tuning (countrycodes + proximity bias) lives entirely
 * here — this is the single place shared by every autocomplete surface
 * in the app (Navbar, Home/Browse search bars, host address
 * autocomplete), since they all route through this one service via
 * GeocodingController.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GeocodingService {

    private final GeocodeCacheRepository geocodeCacheRepository;
    private final RestTemplate           restTemplate;
    private final ObjectMapper           objectMapper;

    @Value("${app.geocode.nominatim-base-url}")
    private String nominatimBaseUrl;

    @Value("${app.geocode.user-agent}")
    private String userAgent;

    @Value("${app.geocode.cache-ttl-days}")
    private int cacheTtlDays;

    // Restricts/prioritizes results to this country — without this,
    // small Indian localities lose ranking priority to unrelated
    // global places that happen to share part of the query text.
    // Comma-separated ISO 3166-1 alpha-2 codes if ever needed
    // (e.g. "in,np"); defaults to India-only.
    @Value("${app.geocode.country-codes:in}")
    private String countryCodes;

    // How many candidates Nominatim returns per search — higher than
    // Nominatim's own default (10) ceiling isn't useful since a
    // dropdown showing more than ~8 options stops being scannable.
    @Value("${app.geocode.search-result-limit:8}")
    private int searchResultLimit;

    // Half-width, in degrees, of the soft "viewbox" bias box drawn
    // around a known bias point (renter/host location). ~1.5 degrees
    // is roughly 150-165km at Indian latitudes — wide enough to keep
    // biasing soft (bounded=0 means Nominatim still returns results
    // outside the box, just ranks in-box results higher) rather than
    // accidentally hiding a real match just outside an arbitrary line.
    @Value("${app.geocode.bias-box-degrees:1.5}")
    private double biasBoxDegrees;

    private static final String TYPE_FORWARD = "FORWARD";
    private static final String TYPE_REVERSE = "REVERSE";

    // ═══════════════════════════════════════════════════════════
    //  FORWARD — text query -> candidate locations
    //  Used by: Navbar location selector, Home/Browse search bars,
    //  host address autocomplete (Step3Location) — all four surfaces
    //  now share this one method via the shared frontend component.
    //
    //  biasLat/biasLng are OPTIONAL — pass the renter's or host's
    //  currently known coordinates (if any) so nearby results rank
    //  first, matching Swiggy/Zomato/Uber-style "near me" ranking.
    //  Cache lookups/writes are keyed on query text only (not bias),
    //  since only the single cached top-result shortcut is affected
    //  and that's an acceptable, deliberate simplification — the live,
    //  bias-aware multi-candidate list is never itself cached.
    // ═══════════════════════════════════════════════════════════
    @Transactional
    public List<GeocodeResultResponse> search(String query, Double biasLat, Double biasLng) {
        if (query == null || query.isBlank()) {
            throw new BadRequestException("Search query cannot be empty");
        }
        String normalizedKey = query.trim().toLowerCase(Locale.ROOT);

        // A cache hit means we've seen this exact query before — return
        // it immediately as a single-item list. Fresh queries always
        // hit Nominatim live so the user gets a real candidate list to
        // pick from (autocomplete needs more than one option).
        var cached = geocodeCacheRepository.findByQueryKeyAndQueryType(normalizedKey, TYPE_FORWARD);
        if (cached.isPresent() && !cached.get().isExpired()) {
            return List.of(toResponse(cached.get()));
        }

        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(nominatimBaseUrl + "/search")
                .queryParam("q", query)
                .queryParam("format", "json")
                .queryParam("addressdetails", 1)
                .queryParam("limit", searchResultLimit)
                .queryParam("dedupe", 1);

        if (countryCodes != null && !countryCodes.isBlank()) {
            builder.queryParam("countrycodes", countryCodes);
        }

        if (biasLat != null && biasLng != null) {
            // viewbox = left,top,right,bottom (min_lon,max_lat,max_lon,min_lat)
            // bounded=0 -> SOFT preference, not a hard filter: results
            // outside the box still return, just ranked lower. This is
            // what lets a host search a location in a different city
            // than their current one while still preferring nearby
            // matches for ambiguous/common place names.
            String viewbox = String.format(Locale.ROOT, "%f,%f,%f,%f",
                    biasLng - biasBoxDegrees, biasLat + biasBoxDegrees,
                    biasLng + biasBoxDegrees, biasLat - biasBoxDegrees);
            builder.queryParam("viewbox", viewbox).queryParam("bounded", 0);
        }

        String url = builder.toUriString();

        JsonNode results = fetchJson(url);
        if (results == null || !results.isArray() || results.isEmpty()) {
            return List.of();
        }

        List<GeocodeResultResponse> candidates = new ArrayList<>();
        for (JsonNode node : results) {
            candidates.add(parseNode(node));
        }

        // Cache only the top candidate under the raw query text — good
        // enough for the common case of the same city/address being
        // searched repeatedly, without trying to cache an entire
        // autocomplete list per keystroke.
        GeocodeResultResponse top = candidates.get(0);
        upsertCache(normalizedKey, TYPE_FORWARD, top);

        return candidates;
    }

    // ═══════════════════════════════════════════════════════════
    //  REVERSE — coordinates -> place name
    //  Used by: renter's browser GPS location on first visit, and now
    //  also the host's "Use my current location" flow + the draggable
    //  pin picker in Step3Location.jsx/EditListingPage.jsx (re-run on
    //  every pin drop, not just once).
    // ═══════════════════════════════════════════════════════════
    @Transactional
    public GeocodeResultResponse reverse(double lat, double lng) {
        // Rounded to ~1km precision so nearby GPS pings within the same
        // city block share a cache row rather than each being a unique
        // miss (raw GPS coordinates are rarely bit-identical twice).
        String roundedKey = String.format(Locale.ROOT, "%.3f,%.3f", lat, lng);

        var cached = geocodeCacheRepository.findByQueryKeyAndQueryType(roundedKey, TYPE_REVERSE);
        if (cached.isPresent() && !cached.get().isExpired()) {
            return toResponse(cached.get());
        }

        String url = UriComponentsBuilder.fromHttpUrl(nominatimBaseUrl + "/reverse")
                .queryParam("lat", lat)
                .queryParam("lon", lng)
                .queryParam("format", "json")
                .queryParam("addressdetails", 1)
                .toUriString();

        JsonNode node = fetchJson(url);
        if (node == null || node.has("error")) {
            throw new BadRequestException("Could not determine your location. Please select it manually.");
        }

        GeocodeResultResponse result = parseNode(node);
        upsertCache(roundedKey, TYPE_REVERSE, result);
        return result;
    }

    // ═══════════════════════════════════════════════════════════
    //  HELPERS
    // ═══════════════════════════════════════════════════════════

    private JsonNode fetchJson(String url) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set(HttpHeaders.USER_AGENT, userAgent);
            HttpEntity<Void> entity = new HttpEntity<>(headers);

            ResponseEntity<String> response =
                    restTemplate.exchange(url, HttpMethod.GET, entity, String.class);

            return objectMapper.readTree(response.getBody());
        } catch (Exception e) {
            log.error("Geocoding request failed for url {}: {}", url, e.getMessage());
            return null;
        }
    }

    private GeocodeResultResponse parseNode(JsonNode node) {
        double lat = node.path("lat").asDouble();
        double lon = node.path("lon").asDouble();
        String displayName = node.path("display_name").asText(null);

        JsonNode address = node.path("address");
        String city = firstNonBlank(
                address.path("city").asText(null),
                address.path("town").asText(null),
                address.path("village").asText(null),
                address.path("suburb").asText(null)
        );
        String state = address.path("state").asText(null);
        // Nominatim's addressdetails=1 response includes "postcode" when
        // known — previously discarded entirely. Needed so a listing's
        // pickup location can store a real PIN code instead of just a
        // free-text display name.
        String postalCode = address.path("postcode").asText(null);

        return GeocodeResultResponse.builder()
                .latitude(lat)
                .longitude(lon)
                .displayName(displayName)
                .city(city)
                .state(state)
                .postalCode(postalCode)
                .build();
    }

    private String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v;
        }
        return null;
    }

    private void upsertCache(String key, String type, GeocodeResultResponse result) {
        GeocodeCache entry = geocodeCacheRepository.findByQueryKeyAndQueryType(key, type)
                .orElse(GeocodeCache.builder().queryKey(key).queryType(type).build());

        entry.setLatitude(result.getLatitude());
        entry.setLongitude(result.getLongitude());
        entry.setDisplayName(result.getDisplayName());
        entry.setCity(result.getCity());
        entry.setState(result.getState());
        entry.setPostalCode(result.getPostalCode());
        entry.setExpiresAt(LocalDateTime.now().plusDays(cacheTtlDays));

        geocodeCacheRepository.save(entry);
    }

    private GeocodeResultResponse toResponse(GeocodeCache cache) {
        return GeocodeResultResponse.builder()
                .latitude(cache.getLatitude())
                .longitude(cache.getLongitude())
                .displayName(cache.getDisplayName())
                .city(cache.getCity())
                .state(cache.getState())
                .postalCode(cache.getPostalCode())
                .build();
    }
}