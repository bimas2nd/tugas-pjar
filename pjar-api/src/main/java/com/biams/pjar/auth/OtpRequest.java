package com.biams.pjar.auth;

import jakarta.validation.constraints.NotBlank;

public record OtpRequest(
        @NotBlank String email,
        @NotBlank String code
) {}
