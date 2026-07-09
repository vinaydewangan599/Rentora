package com.rentora.repository;

import com.rentora.model.HostProfile;
import com.rentora.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface HostProfileRepository extends JpaRepository<HostProfile, Long> {

    // Find host profile by user
    Optional<HostProfile> findByUser(User user);

    // Check if a host profile already exists for a user
    boolean existsByUser(User user);
}   