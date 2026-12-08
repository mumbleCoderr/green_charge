package com.biernatmdev.greencharge.dtos;

import java.time.Instant;

public record AuthResponse(String token, Instant expiresAt) {
}
