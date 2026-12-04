package com.biernatmdev.greencharge.dtos;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.OffsetDateTime;
import java.util.List;

public record NesoGenerationMixResponse(
        @JsonProperty("data") List<IntervalGenerationMix> intervalGenerationMix
) {
    public record IntervalGenerationMix(
        OffsetDateTime from,
        OffsetDateTime to,
        @JsonProperty("generationmix") List<FuelGeneration> generationMix
    ){}

    public record FuelGeneration(
        @JsonProperty("fuel") String fuelName,
        @JsonProperty("perc") double percentage
    ) {}
}
