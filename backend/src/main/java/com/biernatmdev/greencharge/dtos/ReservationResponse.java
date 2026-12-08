package com.biernatmdev.greencharge.dtos;

import com.biernatmdev.greencharge.models.ReservationStatus;

import java.time.Instant;
import java.util.UUID;

public record ReservationResponse(
        UUID reservationId,
        ChargerResponse charger,
        Instant startsAt,
        Instant endsAt,
        ReservationStatus status,
        Instant createdAt
) {}
