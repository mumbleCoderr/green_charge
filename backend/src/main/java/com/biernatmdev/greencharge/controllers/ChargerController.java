package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.dtos.ChargerResponse;
import com.biernatmdev.greencharge.dtos.OccupiedReservationResponse;
import com.biernatmdev.greencharge.services.ChargerService;
import com.biernatmdev.greencharge.services.ReservationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/chargers")
public class ChargerController {
    private final ChargerService chargerService;
    private final ReservationService reservationService;

    @GetMapping
    public List<ChargerResponse> getAllChargers(){
        return chargerService.getAllChargers();
    }

    @GetMapping("/{chargerId}/reservations")
    public List<OccupiedReservationResponse> getOccupiedReservations(@PathVariable("chargerId") UUID chargerId) {
        return reservationService.getOccupiedReservations(chargerId);
    }
}
