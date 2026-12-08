package com.biernatmdev.greencharge.dtos;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.UUID;

public record CreateReservationRequest(
        @NotNull UUID chargerId,
        @NotNull Instant startsAt,
        @Min(1) @Max(6) int hours
) {}
