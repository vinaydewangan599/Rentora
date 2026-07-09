package com.rentora.repository;

import com.rentora.model.Address;
import com.rentora.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AddressRepository extends JpaRepository<Address, Long> {

    // All addresses belonging to a user
    List<Address> findAllByUser(User user);

    // Default address for a user
    Optional<Address> findByUserAndIsDefaultTrue(User user);

    // Permanent address for a user
    Optional<Address> findByUserAndIsPermanentTrue(User user);
}