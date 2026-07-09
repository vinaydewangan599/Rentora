package com.rentora.repository;

import com.rentora.model.EmailVerificationToken;
import com.rentora.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {

    // Most recent unused token for a user — used to verify the OTP they typed.
    Optional<EmailVerificationToken> findFirstByUserAndUsedFalseOrderByCreatedAtDesc(User user);

    // Invalidate any previously-issued, unused tokens before issuing a new one,
    // same pattern as PasswordResetTokenRepository.deleteAllByUser.
    @Modifying
    @Query("DELETE FROM EmailVerificationToken evt WHERE evt.user = :user")
    void deleteAllByUser(User user);
}