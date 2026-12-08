package com.biernatmdev.greencharge.dtos;

import com.biernatmdev.greencharge.entities.Charger;

import java.math.BigDecimal;
import java.util.UUID;

public record ChargerResponse(
        UUID chargerId,
        String name,
        String code,
        String address,
        String city,
        BigDecimal latitude,
        BigDecimal longitude
) {
    public static ChargerResponse from(Charger charger) {
        return new ChargerResponse(
                charger.getChargerId(),
                charger.getName(),
                charger.getCode(),
                charger.getAddress(),
                charger.getCity(),
                charger.getLatitude(),
                charger.getLongitude());
    }
}
