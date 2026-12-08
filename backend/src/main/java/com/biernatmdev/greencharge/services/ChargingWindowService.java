package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.clients.NesoClient;
import com.biernatmdev.greencharge.dtos.ChargingWindowResponse;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse.IntervalGenerationMix;
import com.biernatmdev.greencharge.exceptions.ForecastUnavailableException;
import com.biernatmdev.greencharge.models.CleanEnergyFuelName;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChargingWindowService {
    private final NesoClient nesoClient;
    private final Clock clock;
    private static final int FORECAST_HOURS = 48;
    private static final int INTERVALS_IN_HOUR = 2;

    public ChargingWindowResponse calculateBestChargingWindow(int hours) {
        List<ChargingWindowResponse> allChargingWindows = calculateAllChargingWindows(hours);

        ChargingWindowResponse bestChargingWindow = allChargingWindows.getFirst();

        for (ChargingWindowResponse chargingWindow : allChargingWindows) {
            if (chargingWindow.cleanEnergyPercentage() > bestChargingWindow.cleanEnergyPercentage()) {
                bestChargingWindow = chargingWindow;
            }
        }

        return bestChargingWindow;
    }

    public List<ChargingWindowResponse> calculateAllChargingWindows(int hours) {
        int chargingWindowSize = hours * INTERVALS_IN_HOUR;
        Instant from = clock.instant();
        Instant to = from.plus(FORECAST_HOURS, ChronoUnit.HOURS);
        NesoGenerationMixResponse nesoResponse = nesoClient.getIntervalGenerationMix(from, to);

        if (nesoResponse == null || nesoResponse.intervalGenerationMix() == null || nesoResponse.intervalGenerationMix().isEmpty()) {
            throw new ForecastUnavailableException("No data returned from NESO service");
        }

        List<IntervalGenerationMix> intervalGenerationMixes = nesoResponse.intervalGenerationMix().stream()
                .filter(interval -> !interval.from().toInstant().isBefore(from))
                .toList();

        List<Double> cleanEnergyPercents = intervalGenerationMixes.stream()
                .map(mix -> mix.generationMix().stream()
                        .filter(fuel -> CleanEnergyFuelName.isCleanFuel(fuel.fuelName()))
                        .mapToDouble(fuel -> fuel.percentage()).sum()).toList();

        if (cleanEnergyPercents.size() < chargingWindowSize) {
            throw new ForecastUnavailableException("Not enough forecast data for a " + hours + " hour window");
        }

        List<ChargingWindowResponse> allChargingWindows = new ArrayList<>();

        for (int i = 0; i <= cleanEnergyPercents.size() - chargingWindowSize; i++) {
            double chargingWindowCleanEnergy = 0d;
            for (int j = i; j < i + chargingWindowSize; j++) {
                chargingWindowCleanEnergy += cleanEnergyPercents.get(j);
            }

            chargingWindowCleanEnergy /= chargingWindowSize;
            Instant startsAt = intervalGenerationMixes.get(i).from().toInstant();
            Instant endsAt = intervalGenerationMixes.get(i + chargingWindowSize - 1).to().toInstant();

            ChargingWindowResponse chargingWindowResponse = new ChargingWindowResponse(startsAt, endsAt, chargingWindowCleanEnergy);
            allChargingWindows.add(chargingWindowResponse);
        }

        return allChargingWindows;
    }
}
