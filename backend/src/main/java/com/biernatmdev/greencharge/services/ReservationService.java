package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.dtos.CreateReservationRequest;
import com.biernatmdev.greencharge.dtos.OccupiedReservationResponse;
import com.biernatmdev.greencharge.dtos.ReservationResponse;
import com.biernatmdev.greencharge.dtos.UpdateReservationStatusRequest;
import com.biernatmdev.greencharge.entities.Charger;
import com.biernatmdev.greencharge.entities.Reservation;
import com.biernatmdev.greencharge.exceptions.*;
import com.biernatmdev.greencharge.models.ReservationStatus;
import com.biernatmdev.greencharge.repositories.ChargerRepository;
import com.biernatmdev.greencharge.repositories.ReservationRepository;
import com.biernatmdev.greencharge.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReservationService {
    private final ReservationRepository reservationRepository;
    private final ChargerRepository chargerRepository;
    private final UserRepository userRepository;
    private final Clock clock;
    private final static int INTERVAL_MINUTES = 30;

    @Transactional
    public ReservationResponse createReservation(UUID userId, CreateReservationRequest request){
        Instant startsAt = request.startsAt();
        Instant endsAt = startsAt.plus(request.hours(), ChronoUnit.HOURS);
        validateStartsAt(startsAt);

        Charger charger = chargerRepository.findById(request.chargerId())
                .orElseThrow(() -> new ChargerNotFoundException("Charger " + request.chargerId() + " does not exist"));

        if (reservationRepository.existsOverlapping(charger.getChargerId(), ReservationStatus.ACTIVE, startsAt, endsAt)) {
            throw new ReservationConflictException("Charger " + charger.getCode() + " is already reserved at this time");
        }

        Reservation reservation = new Reservation();
        reservation.setUser(userRepository.findById(userId)
                .orElseThrow(() -> new InvalidCredentialsException("User does not exist")));
        reservation.setCharger(charger);
        reservation.setStartsAt(startsAt);
        reservation.setEndsAt(endsAt);
        reservation.setStatus(ReservationStatus.ACTIVE);

        try {
            return ReservationResponse.from(reservationRepository.saveAndFlush(reservation));
        } catch (DataIntegrityViolationException e) {
            throw new ReservationConflictException("Charger " + charger.getCode() + " is already reserved at this time");
        }
    }

    @Transactional
    public List<ReservationResponse> getUserReservations(UUID userId) {
        return reservationRepository.findAllByUserIdWithCharger(userId).stream()
                .map(ReservationResponse::from)
                .toList();
    }

    @Transactional
    public ReservationResponse updateReservationStatus(UUID userId, UUID reservationId, UpdateReservationStatusRequest request) {
        Reservation reservation = reservationRepository.findByIdAndUserIdWithCharger(reservationId, userId)
                .orElseThrow(() -> new ReservationNotFoundException("Reservation " + reservationId + " does not exist"));

        validateStatusChange(reservation, request.status());
        reservation.setStatus(request.status());
        reservationRepository.save(reservation);

        return ReservationResponse.from(reservation);
    }

    @Transactional()
    public List<OccupiedReservationResponse> getOccupiedReservations(UUID chargerId) {
        if (!chargerRepository.existsById(chargerId)) {
            throw new ChargerNotFoundException("Charger " + chargerId + " does not exist");
        }

        return reservationRepository.findOccupiedByChargerId(chargerId, ReservationStatus.ACTIVE, clock.instant()).stream()
                .map(occupiedReservationResponse -> OccupiedReservationResponse.from(occupiedReservationResponse))
                .toList();
    }

    private void validateStartsAt(Instant startsAt){
        if(!startsAt.isAfter(clock.instant())){
            throw new InvalidReservationException("Reservation can not start in the past");
        }

        OffsetDateTime start = startsAt.atOffset(ZoneOffset.UTC);
        if (start.getMinute() % INTERVAL_MINUTES != 0 || start.getSecond() != 0 || start.getNano() != 0) {
            throw new InvalidReservationException("Reservation must start at a full or half hour");
        }
    }

    private void validateStatusChange(Reservation reservation, ReservationStatus newStatus) {
        if (reservation.getStatus() != ReservationStatus.ACTIVE || newStatus != ReservationStatus.CANCELLED) {
            throw new InvalidReservationStatusChangeException(
                    "Reservation status cannot be changed from " + reservation.getStatus() + " to " + newStatus);
        }
        if (!reservation.getStartsAt().isAfter(clock.instant())) {
            throw new InvalidReservationStatusChangeException("Reservation that has already started cannot be cancelled");
        }
    }
}
