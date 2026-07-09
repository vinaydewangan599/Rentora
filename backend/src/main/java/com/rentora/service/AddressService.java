package com.rentora.service;

import com.rentora.dto.request.AddressRequest;
import com.rentora.dto.response.AddressResponse;
import com.rentora.exception.BadRequestException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.Address;
import com.rentora.model.User;
import com.rentora.repository.AddressRepository;
import com.rentora.repository.HostProfileRepository;
import com.rentora.repository.ListingRepository;
import com.rentora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AddressService {

    private final AddressRepository     addressRepository;
    private final UserRepository        userRepository;
    private final HostProfileRepository hostProfileRepository;
    private final ListingRepository     listingRepository;

    // ═══════════════════════════════════════════════════════════════════════
    //  LIST
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional(readOnly = true)
    public List<AddressResponse> getAddresses(String email) {
        User user = loadUser(email);
        return addressRepository.findAllByUser(user).stream()
                .map(AddressResponse::from)
                .toList();
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  CREATE
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public AddressResponse createAddress(String email, AddressRequest req) {
        User user = loadUser(email);

        // The very first address a user adds automatically becomes their
        // default — mirrors how becomeHost() always creates its address
        // with isDefault=true, so the invariant "at least one default
        // address exists once you have any" holds everywhere.
        boolean isFirstAddress = addressRepository.findAllByUser(user).isEmpty();

        Address address = Address.builder()
                .user(user)
                .addressLine1(req.getAddressLine1())
                .addressLine2(req.getAddressLine2())
                .city(req.getCity())
                .state(req.getState())
                .pincode(req.getPincode())
                .country(req.getCountry())
                .isPermanent(req.getIsPermanent())
                .isDefault(isFirstAddress)
                .build();

        address = addressRepository.save(address);
        log.info("Address created for user {}: {}", email, address.getId());
        return AddressResponse.from(address);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  UPDATE
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public AddressResponse updateAddress(String email, Long addressId, AddressRequest req) {
        User user = loadUser(email);
        Address address = loadOwnedAddress(user, addressId);

        address.setAddressLine1(req.getAddressLine1());
        address.setAddressLine2(req.getAddressLine2());
        address.setCity(req.getCity());
        address.setState(req.getState());
        address.setPincode(req.getPincode());
        address.setCountry(req.getCountry());
        address.setIsPermanent(req.getIsPermanent());

        addressRepository.save(address);
        log.info("Address {} updated for user {}", addressId, email);

        // NOTE: any Listing pointing at this address keeps a
        // DENORMALIZED SNAPSHOT of pickupLocation/city/state/postalCode
        // taken at the time the listing was created/last saved (see
        // ListingService.buildPickupLocationString()) — it is NOT
        // automatically refreshed here. This mirrors the same
        // intentional snapshot pattern already used for Booking's
        // renter/price fields elsewhere in this codebase: a listing's
        // displayed pickup address stays exactly what a renter saw
        // when browsing/booking, even if the host edits their saved
        // address afterward. If the host wants a listing to reflect an
        // updated address, they re-save the listing (EditListingPage),
        // which re-resolves and re-copies the address's current fields.
        return AddressResponse.from(address);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  DELETE
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public void deleteAddress(String email, Long addressId) {
        User user = loadUser(email);
        Address address = loadOwnedAddress(user, addressId);

        // Block deleting the address currently linked to the user's host
        // profile — HostService.becomeHost() ties a HostProfile to exactly
        // one Address, and removing it here would leave that FK dangling
        // (or fail at the DB level, depending on the FK constraint).
        hostProfileRepository.findByUser(user).ifPresent(hp -> {
            if (hp.getAddress() != null && hp.getAddress().getId().equals(addressId)) {
                throw new BadRequestException(
                        "This address is linked to your host profile and can't be deleted. " +
                                "Add a different address first if you'd like to remove this one.");
            }
        });

        // Block deleting an address currently selected as a listing's
        // pickup point — same reasoning as the host-profile guard above.
        // The DB-level FK (address_id ON DELETE RESTRICT) would also
        // reject this, but failing here first gives a clear, actionable
        // message instead of a raw constraint-violation error surfacing
        // to the host.
        if (listingRepository.existsByAddressId(addressId)) {
            throw new BadRequestException(
                    "This address is used as a pickup location on one of your listings and can't be deleted. " +
                            "Update that listing to use a different address first if you'd like to remove this one.");
        }

        boolean wasDefault = address.getIsDefault();
        addressRepository.delete(address);

        // Promote another address to default so the user is never left
        // without one, if any remain.
        if (wasDefault) {
            addressRepository.findAllByUser(user).stream().findFirst().ifPresent(next -> {
                next.setIsDefault(true);
                addressRepository.save(next);
            });
        }

        log.info("Address {} deleted for user {}", addressId, email);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  SET DEFAULT
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public AddressResponse setDefaultAddress(String email, Long addressId) {
        User user = loadUser(email);
        Address address = loadOwnedAddress(user, addressId);

        addressRepository.findByUserAndIsDefaultTrue(user).ifPresent(current -> {
            if (!current.getId().equals(addressId)) {
                current.setIsDefault(false);
                addressRepository.save(current);
            }
        });

        address.setIsDefault(true);
        addressRepository.save(address);
        log.info("Address {} set as default for user {}", addressId, email);
        return AddressResponse.from(address);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  HELPERS
    // ═══════════════════════════════════════════════════════════════════════

    private User loadUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    // Ownership check reports a plain 404 rather than a 403 — never confirms
    // to a caller that an address ID exists at all if it isn't theirs.
    private Address loadOwnedAddress(User user, Long addressId) {
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));
        if (!address.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Address not found");
        }
        return address;
    }
}