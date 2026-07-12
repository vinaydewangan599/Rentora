package com.rentora.config;

import com.rentora.security.JwtAuthFilter;
import com.rentora.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter          jwtAuthFilter;
    private final UserDetailsServiceImpl userDetailsService;

    /* ── Fully public endpoints (no auth at all) ──────────────────────────── */
    private static final String[] PUBLIC_URLS = {
            "/api/v1/auth/**",
            "/api/v1/geocode/**",
            "/actuator/health",
            "/v3/api-docs/**",
            "/swagger-ui/**"
    };
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(PUBLIC_URLS).permitAll()
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // ── Categories — fully public read access ──────────
                        .requestMatchers(HttpMethod.GET, "/api/v1/categories/**").permitAll()

                        // ── Listings — public browse & detail view ─────────
                        // IMPORTANT: order matters. The more specific "my-listings"
                        // rule is declared BEFORE the numeric {id} rule so it always
                        // wins the match, regardless of regex path-variable support
                        // across Spring Security versions. This is also enforced by
                        // @PreAuthorize on the controller as a second layer of defense.
                        .requestMatchers(HttpMethod.GET, "/api/v1/listings/my-listings/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/v1/listings").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/listings/{id:[0-9]+}").permitAll()

                        // ── Bookings — every booking endpoint requires
                        // authentication; there is no public booking data.
                        // Fine-grained rules (renter-only on create/cancel,
                        // host-only on confirm/host-bookings, and the
                        // "is this person the renter or the host of THIS
                        // specific booking" ownership check) are enforced
                        // at the method level via @PreAuthorize on
                        // BookingController plus the explicit ownership
                        // checks inside BookingService — a path-based rule
                        // alone can't express "owns this specific row,"
                        // so this entry is intentionally just .authenticated()
                        // rather than role-restricted. ───────────────────────
                        .requestMatchers("/api/v1/bookings/**").authenticated()

                        // ── Payments — Razorpay order creation + verification.
                        // Same reasoning as bookings: ownership (does this
                        // payment/booking belong to the caller) is a row-level
                        // check done inside RazorpayService, not expressible
                        // as a path rule. ─────────────────────────────────────
                        .requestMatchers("/api/v1/payments/**").authenticated()

                        // ── Reviews — listing reviews are public read,
                        // same as listing detail itself. Creating a
                        // review requires auth + ownership of the
                        // booking, enforced in ReviewService. ──────────
                        .requestMatchers(HttpMethod.GET, "/api/v1/listings/*/reviews").permitAll()
                        .requestMatchers("/api/v1/reviews/**").authenticated()

                        // ── Host dashboard & earnings — host-only,
                        // enforced by @PreAuthorize on HostController. ──
                        .requestMatchers("/api/v1/host/dashboard").authenticated()
                        .requestMatchers("/api/v1/host/earnings").authenticated()
                        .requestMatchers("/api/v1/host/listings/**").authenticated()

                        // ── User account — profile, password, email-change,
                        // host-profile. Every route requires auth; host-profile
                        // GET/PATCH are further restricted to HOST/ADMIN via
                        // @PreAuthorize on UserController. ──────────────────
                        .requestMatchers("/api/v1/user/**").authenticated()

                        // ── Saved addresses — any authenticated user (host
                        // or not); ownership of a specific address row is
                        // checked inside AddressService. ────────────────────
                        .requestMatchers("/api/v1/addresses/**").authenticated()

                        // ── Wishlist — any authenticated user; ownership is
                        // implicit since every query is scoped to the caller's
                        // own userId inside WishlistService. ─────────────────
                        .requestMatchers("/api/v1/wishlist/**").authenticated()

                        .anyRequest().authenticated()
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of(
                "http://localhost:3000",
                "http://localhost:5173",
                "https://rentora-six.vercel.app",
                "https://*.vercel.app",
                "https://*.rentora.com"
        ));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setExposedHeaders(List.of("Authorization"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}