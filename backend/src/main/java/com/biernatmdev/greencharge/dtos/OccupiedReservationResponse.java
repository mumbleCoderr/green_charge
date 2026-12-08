package com.biernatmdev.greencharge.dtos;

import com.biernatmdev.greencharge.entities.Charger;
import com.biernatmdev.greencharge.entities.Reservation;

import java.time.Instant;

public record OccupiedReservationResponse(
        Instant startsAt,
        Instant endsAt
) {
    public static OccupiedReservationResponse from(Reservation reservation) {
        return new OccupiedReservationResponse(
                reservation.getStartsAt(),
                reservation.getEndsAt());
    }
}
