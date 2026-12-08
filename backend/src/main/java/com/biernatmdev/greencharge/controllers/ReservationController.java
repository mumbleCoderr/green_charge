package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.dtos.CreateReservationRequest;
import com.biernatmdev.greencharge.dtos.ReservationResponse;
import com.biernatmdev.greencharge.dtos.UpdateReservationStatusRequest;
import com.biernatmdev.greencharge.services.ReservationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/reservations")
public class ReservationController {
    private final ReservationService reservationService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationResponse createReservation(@AuthenticationPrincipal Jwt jwt,
                                                 @Valid @RequestBody CreateReservationRequest request) {
        return reservationService.createReservation(userIdFrom(jwt), request);
    }

    @GetMapping
    public List<ReservationResponse> getUserReservations(@AuthenticationPrincipal Jwt jwt) {
        return reservationService.getUserReservations(userIdFrom(jwt));
    }

    @PatchMapping("/{reservationId}")
    public ReservationResponse updateReservationStatus(@AuthenticationPrincipal Jwt jwt,
                                                       @PathVariable("reservationId") UUID reservationId,
                                                       @Valid @RequestBody UpdateReservationStatusRequest request) {
        return reservationService.updateReservationStatus(userIdFrom(jwt), reservationId, request);
    }

    private UUID userIdFrom(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }
}
