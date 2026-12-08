package com.biernatmdev.greencharge.dtos;

import com.biernatmdev.greencharge.entities.Reservation;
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
) {
    public static ReservationResponse from(Reservation reservation) {
        return new ReservationResponse(
                reservation.getReservationId(),
                ChargerResponse.from(reservation.getCharger()),
                reservation.getStartsAt(),
                reservation.getEndsAt(),
                reservation.getStatus(),
                reservation.getCreatedAt());
    }
}
