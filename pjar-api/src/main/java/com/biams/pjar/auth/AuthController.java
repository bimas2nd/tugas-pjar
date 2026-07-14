package com.biams.pjar.auth;

import com.biams.pjar.email.EmailService;
import com.biams.pjar.otp.OtpCode;
import com.biams.pjar.otp.OtpService;
import com.biams.pjar.security.JwtTokenProvider;
import com.biams.pjar.user.User;
import com.biams.pjar.user.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final OtpService otpService;
    private final EmailService emailService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        boolean isNewUser = !userService.emailExists(request.email());

        User user;
        if (isNewUser) {
            user = userService.register(
                    request.email(),
                    request.password(),
                    request.fullName() != null ? request.fullName() : request.email().split("@")[0]
            );
        } else {
            user = userService.findByEmail(request.email())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (!userService.verifyPassword(request.password(), user)) {
                throw new RuntimeException("Invalid email or password.");
            }
        }

        // Already verified → skip OTP, return token directly
        if (user.isVerified()) {
            String token = jwtTokenProvider.generateToken(user.getEmail());
            return ResponseEntity.ok(AuthResponse.builder()
                    .success(true)
                    .message("Login successful.")
                    .token(token)
                    .email(user.getEmail())
                    .fullName(user.getFullName())
                    .build());
        }

        // New or unverified → send OTP
        OtpCode otp = otpService.generateOtp(user, "LOGIN");
        emailService.sendOtpEmail(user.getEmail(), otp.getCode(), user.getFullName());

        return ResponseEntity.ok(AuthResponse.builder()
                .success(true)
                .message("OTP sent to " + maskEmail(user.getEmail()))
                .isNewUser(isNewUser)
                .build());
    }

    @PostMapping("/otp")
    public ResponseEntity<AuthResponse> verifyOtp(@Valid @RequestBody OtpRequest request) {
        User user = userService.findByEmail(request.email())
                .orElseThrow(() -> new RuntimeException("User not found"));

        otpService.verifyOtp(user, request.code(), "LOGIN");

        if (!user.isVerified()) {
            userService.markVerified(user.getId());
        }

        String token = jwtTokenProvider.generateToken(user.getEmail());

        return ResponseEntity.ok(AuthResponse.builder()
                .success(true)
                .message("Login successful.")
                .token(token)
                .email(user.getEmail())
                .fullName(user.getFullName())
                .build());
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> me() {
        var auth = org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication();
        String email = (auth != null && !auth.getName().equals("anonymousUser")) ? auth.getName() : null;

        if (email == null) {
            return ResponseEntity.status(401).body(AuthResponse.builder()
                    .success(false)
                    .message("Unauthorized.")
                    .build());
        }

        User user = userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(AuthResponse.builder()
                .success(true)
                .email(user.getEmail())
                .fullName(user.getFullName())
                .isNewUser(!user.isVerified())
                .build());
    }

    private String maskEmail(String email) {
        int at = email.indexOf('@');
        if (at <= 1) return email;
        return email.charAt(0) + "***" + email.substring(at - 1);
    }
}
