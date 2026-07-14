package com.biams.pjar.otp;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface OtpRepository extends JpaRepository<OtpCode, UUID> {
    Optional<OtpCode> findTopByUserIdAndPurposeAndIsUsedFalseOrderByCreatedAtDesc(
            UUID userId, String purpose);
    long countByUserIdAndPurposeAndIsUsedFalseAndExpiresAtAfter(
            UUID userId, String purpose, java.time.Instant now);
}
