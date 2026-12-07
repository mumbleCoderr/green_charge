package com.biernatmdev.greencharge.dtos;

import java.time.Instant;

public record ChargingWindowResponse(
        Instant startsAt,
        Instant endsAt,
        Double cleanEnergyPercentage
){}
