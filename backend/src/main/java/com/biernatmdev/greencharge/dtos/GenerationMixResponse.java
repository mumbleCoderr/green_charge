package com.biernatmdev.greencharge.dtos;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record GenerationMixResponse(
        List<DailyGenerationMix> dailyGenerationMixes
) {
    public record DailyGenerationMix(
        LocalDate date,
        List<DailyFuelGeneration> dailyFuelGenerations,
        Double cleanEnergyPercentage,
        boolean isFullDay,
        Instant endsAt
    ){}

    public record DailyFuelGeneration(
            String fuelName,
            double percentage
    ){}
}
