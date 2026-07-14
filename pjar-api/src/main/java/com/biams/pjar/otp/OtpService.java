package com.biams.pjar.otp;

import com.biams.pjar.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OtpService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final OtpRepository otpRepository;

    @Value("${app.otp.expiry-minutes:5}")
    private int otpExpiryMinutes;

    @Transactional
    public OtpCode generateOtp(User user, String purpose) {
        invalidateExistingOtps(user.getId(), purpose);

        String code = String.format("%06d", RANDOM.nextInt(1000000));

        OtpCode otp = OtpCode.builder()
                .user(user)
                .code(code)
                .purpose(purpose)
                .isUsed(false)
                .expiresAt(Instant.now().plus(otpExpiryMinutes, ChronoUnit.MINUTES))
                .build();

        return otpRepository.save(otp);
    }

    @Transactional
    public OtpCode verifyOtp(User user, String code, String purpose) {
        Optional<OtpCode> otpOpt = otpRepository
                .findTopByUserIdAndPurposeAndIsUsedFalseOrderByCreatedAtDesc(
                        user.getId(), purpose);

        OtpCode otp = otpOpt.orElseThrow(() ->
                new RuntimeException("No OTP found. Please request a new one."));

        if (otp.getExpiresAt().isBefore(Instant.now())) {
            throw new RuntimeException("OTP has expired. Please request a new one.");
        }

        if (!otp.getCode().equals(code)) {
            throw new RuntimeException("Invalid OTP code.");
        }

        otp.setUsed(true);
        otpRepository.save(otp);
        return otp;
    }

    private void invalidateExistingOtps(java.util.UUID userId, String purpose) {
        otpRepository.findTopByUserIdAndPurposeAndIsUsedFalseOrderByCreatedAtDesc(
                userId, purpose).ifPresent(otp -> {
            otp.setUsed(true);
            otpRepository.save(otp);
        });
    }
}
