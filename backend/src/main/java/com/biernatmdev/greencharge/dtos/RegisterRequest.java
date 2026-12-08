package com.biernatmdev.greencharge.dtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 128) String firstName,
        @NotBlank @Size(max = 128) String lastName,
        @NotBlank @Email @Size(max = 128) String email,
        @NotBlank @Size(min = 8, max = 255) String password
) {}
