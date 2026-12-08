package com.biernatmdev.greencharge.dtos;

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
) {}
