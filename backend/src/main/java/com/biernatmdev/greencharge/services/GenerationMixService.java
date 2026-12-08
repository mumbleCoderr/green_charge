package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.clients.NesoClient;
import com.biernatmdev.greencharge.dtos.GenerationMixResponse;
import com.biernatmdev.greencharge.dtos.GenerationMixResponse.DailyFuelGeneration;
import com.biernatmdev.greencharge.dtos.GenerationMixResponse.DailyGenerationMix;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse.FuelGeneration;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse.IntervalGenerationMix;
import com.biernatmdev.greencharge.exceptions.ForecastUnavailableException;
import com.biernatmdev.greencharge.models.CleanEnergyFuelName;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
public class GenerationMixService {
    private final NesoClient nesoClient;
    private final Clock clock;
    private final ZoneId zoneId;
    private static final int FORECAST_DAYS = 3;

    public GenerationMixResponse getDailyGenerationMixes() {
        LocalDate startDay = LocalDate.now(clock.withZone(zoneId));
        Instant from = startDay.atStartOfDay(zoneId).toInstant();

        Instant to = startDay.plusDays(FORECAST_DAYS).atStartOfDay(zoneId).toInstant();

        NesoGenerationMixResponse nesoResponse = nesoClient.getIntervalGenerationMix(from, to);
        if (nesoResponse == null || nesoResponse.intervalGenerationMix() == null || nesoResponse.intervalGenerationMix().isEmpty()) {
            throw new ForecastUnavailableException("No data returned from NESO service");
        }

        List<IntervalGenerationMix> intervalGenerationMixes = nesoResponse.intervalGenerationMix();
        Map<LocalDate, List<IntervalGenerationMix>> intervalsByDay = intervalGenerationMixes.stream()
                .filter(interval -> !interval.from().toInstant().isBefore(from))
                .collect(Collectors.groupingBy(interval -> interval.from().atZoneSameInstant(zoneId).toLocalDate()));

        List<DailyGenerationMix> dailyGenerationMixes = new ArrayList<>();
        for (int i = 0; i < FORECAST_DAYS; i++) {
            LocalDate date = startDay.plusDays(i);
            List<IntervalGenerationMix> intervals = intervalsByDay.get(date);
            if (intervals == null || intervals.isEmpty()) {
                dailyGenerationMixes.add(new DailyGenerationMix(
                        date,
                        Collections.emptyList(),
                        null,
                        false,
                        null
                ));
            } else {
                DailyGenerationMix dailyGenerationMix = calculateDailyGenerationMix(date, intervals);
                dailyGenerationMixes.add(dailyGenerationMix);
            }
        }

        GenerationMixResponse generationMixResponse = new GenerationMixResponse(dailyGenerationMixes);

        return generationMixResponse;
    }

    private DailyGenerationMix calculateDailyGenerationMix(LocalDate date, List<IntervalGenerationMix> intervals) {
        Map<String, Double> sumsOfFuelsGeneration = new HashMap<>();
        for (IntervalGenerationMix interval : intervals) {
            for (FuelGeneration fuelGeneration : interval.generationMix()) {
                sumsOfFuelsGeneration.merge(fuelGeneration.fuelName(), fuelGeneration.percentage(), Double::sum);
            }
        }

        List<DailyFuelGeneration> dailyFuelGenerations = new ArrayList<>();
        sumsOfFuelsGeneration.forEach((fuelName, sum) -> {
            dailyFuelGenerations.add(new DailyFuelGeneration(fuelName, sum / intervals.size()));
        });

        double cleanFuelsPercentage = dailyFuelGenerations.stream().filter(fuelGeneration ->
                        CleanEnergyFuelName.isCleanFuel(fuelGeneration.fuelName()))
                .mapToDouble(dailyFuelGeneration -> dailyFuelGeneration.percentage()).sum();

        Instant endsAt = intervals.getLast().to().toInstant();
        Instant nextDayStartsAt = date.plusDays(1).atStartOfDay(zoneId).toInstant();
        boolean isFullDay = endsAt.equals(nextDayStartsAt);

        DailyGenerationMix dailyGenerationMix = new DailyGenerationMix(
                date,
                dailyFuelGenerations,
                cleanFuelsPercentage,
                isFullDay,
                endsAt
        );

        return dailyGenerationMix;
    }
}
