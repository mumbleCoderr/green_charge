package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.clients.NesoClient;
import com.biernatmdev.greencharge.dtos.ChargingWindowResponse;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse.FuelGeneration;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse.IntervalGenerationMix;
import com.biernatmdev.greencharge.exceptions.ForecastUnavailableException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.*;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class ChargingWindowServiceTest {
    @Mock
    private NesoClient nesoClient;

    @Test
    void shouldRequestFortyEightHoursOfForecastFromNow() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 50, 50));

        chargingWindowService.calculateBestChargingWindow(1);

        verify(nesoClient).getIntervalGenerationMix(
                Instant.parse("2026-12-07T10:00:00Z"),
                Instant.parse("2026-12-09T10:00:00Z"));
    }

    @Test
    void shouldFindWindowWithHighestAverageCleanEnergy() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 10, 20, 80, 90, 30, 10));

        ChargingWindowResponse window = chargingWindowService.calculateBestChargingWindow(1);

        assertThat(window.startsAt()).isEqualTo(Instant.parse("2026-12-07T11:00:00Z"));
        assertThat(window.endsAt()).isEqualTo(Instant.parse("2026-12-07T12:00:00Z"));
        assertThat(window.cleanEnergyPercentage()).isCloseTo(85.0, within(0.001));
    }

    @Test
    void shouldFindWindowAtStartOfForecast() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 90, 80, 10, 10, 10));

        ChargingWindowResponse window = chargingWindowService.calculateBestChargingWindow(1);

        assertThat(window.startsAt()).isEqualTo(Instant.parse("2026-12-07T10:00:00Z"));
        assertThat(window.endsAt()).isEqualTo(Instant.parse("2026-12-07T11:00:00Z"));
        assertThat(window.cleanEnergyPercentage()).isCloseTo(85.0, within(0.001));
    }

    @Test
    void shouldFindWindowAtEndOfForecast() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 10, 10, 10, 80, 90));

        ChargingWindowResponse window = chargingWindowService.calculateBestChargingWindow(1);

        assertThat(window.startsAt()).isEqualTo(Instant.parse("2026-12-07T11:30:00Z"));
        assertThat(window.endsAt()).isEqualTo(Instant.parse("2026-12-07T12:30:00Z"));
        assertThat(window.cleanEnergyPercentage()).isCloseTo(85.0, within(0.001));
    }

    @Test
    void shouldFindWindowCrossingMidnight() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T22:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T22:00Z", 10, 10, 10, 80, 90, 10, 10));

        ChargingWindowResponse window = chargingWindowService.calculateBestChargingWindow(1);

        assertThat(window.startsAt()).isEqualTo(Instant.parse("2026-12-07T23:30:00Z"));
        assertThat(window.endsAt()).isEqualTo(Instant.parse("2026-12-08T00:30:00Z"));
        assertThat(window.cleanEnergyPercentage()).isCloseTo(85.0, within(0.001));
    }

    @Test
    void shouldChooseEarliestWindowWhenAveragesAreEqual() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 80, 90, 10, 80, 90));

        ChargingWindowResponse window = chargingWindowService.calculateBestChargingWindow(1);

        assertThat(window.startsAt()).isEqualTo(Instant.parse("2026-12-07T10:00:00Z"));
    }

    @Test
    void shouldIgnoreIntervalsThatStartedBeforeNow() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:10:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T09:30Z", 100, 100, 10, 20, 30));

        ChargingWindowResponse window = chargingWindowService.calculateBestChargingWindow(1);

        assertThat(window.startsAt()).isEqualTo(Instant.parse("2026-12-07T11:00:00Z"));
        assertThat(window.endsAt()).isEqualTo(Instant.parse("2026-12-07T12:00:00Z"));
        assertThat(window.cleanEnergyPercentage()).isCloseTo(25.0, within(0.001));
    }

    @Test
    void shouldCalculateAverageOverWholeWindowForMultipleHours() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 0, 40, 50, 60, 70, 80, 90, 0));

        ChargingWindowResponse window = chargingWindowService.calculateBestChargingWindow(3);

        assertThat(window.startsAt()).isEqualTo(Instant.parse("2026-12-07T10:30:00Z"));
        assertThat(window.endsAt()).isEqualTo(Instant.parse("2026-12-07T13:30:00Z"));
        assertThat(window.cleanEnergyPercentage()).isCloseTo(65.0, within(0.001));
    }

    @Test
    void shouldCountOnlyCleanFuelsInCleanEnergyPercentage() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        FuelGeneration[] allFuels = {
                fuel("biomass", 5), fuel("coal", 1), fuel("gas", 30),
                fuel("hydro", 2), fuel("imports", 7), fuel("nuclear", 15),
                fuel("other", 3), fuel("solar", 10), fuel("wind", 27)
        };
        givenNesoReturns(List.of(
                interval("2026-12-07T10:00Z", "2026-12-07T10:30Z", allFuels),
                interval("2026-12-07T10:30Z", "2026-12-07T11:00Z", allFuels)
        ));

        ChargingWindowResponse window = chargingWindowService.calculateBestChargingWindow(1);

        assertThat(window.cleanEnergyPercentage()).isCloseTo(59.0, within(0.001));
    }

    @Test
    void shouldThrowWhenNotEnoughIntervalsForWindow() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 50, 50, 50));

        assertThatThrownBy(() -> chargingWindowService.calculateBestChargingWindow(2))
                .isInstanceOf(ForecastUnavailableException.class)
                .hasMessageContaining("2 hour");
    }

    @Test
    void shouldThrowWhenAllIntervalsStartedBeforeNow() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T09:00Z", 50, 50));

        assertThatThrownBy(() -> chargingWindowService.calculateBestChargingWindow(1))
                .isInstanceOf(ForecastUnavailableException.class);
    }

    @Test
    void shouldThrowWhenNesoReturnsNoData() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(List.of());

        assertThatThrownBy(() -> chargingWindowService.calculateBestChargingWindow(1))
                .isInstanceOf(ForecastUnavailableException.class);
    }

    @Test
    void shouldReturnEveryPossibleWindowForGivenHours() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 10, 20, 30, 40, 50));

        List<ChargingWindowResponse> windows = chargingWindowService.calculateAllChargingWindows(1);

        assertThat(windows).hasSize(4);
    }

    @Test
    void shouldReturnSingleWindowWhenIntervalsExactlyFillIt() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 10, 20, 30, 40));

        List<ChargingWindowResponse> windows = chargingWindowService.calculateAllChargingWindows(2);

        assertThat(windows).hasSize(1);
        assertThat(windows.getFirst().startsAt()).isEqualTo(Instant.parse("2026-12-07T10:00:00Z"));
        assertThat(windows.getFirst().endsAt()).isEqualTo(Instant.parse("2026-12-07T12:00:00Z"));
        assertThat(windows.getFirst().cleanEnergyPercentage()).isCloseTo(25.0, within(0.001));
    }

    @Test
    void shouldCalculateEachWindowInChronologicalOrder() {
        ChargingWindowService chargingWindowService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervalsWithWind("2026-12-07T10:00Z", 10, 20, 30, 40));

        List<ChargingWindowResponse> windows = chargingWindowService.calculateAllChargingWindows(1);

        assertThat(windows).extracting(ChargingWindowResponse::startsAt).containsExactly(
                Instant.parse("2026-12-07T10:00:00Z"),
                Instant.parse("2026-12-07T10:30:00Z"),
                Instant.parse("2026-12-07T11:00:00Z"));
        assertThat(windows).extracting(ChargingWindowResponse::endsAt).containsExactly(
                Instant.parse("2026-12-07T11:00:00Z"),
                Instant.parse("2026-12-07T11:30:00Z"),
                Instant.parse("2026-12-07T12:00:00Z"));
        assertThat(windows).extracting(ChargingWindowResponse::cleanEnergyPercentage)
                .containsExactly(15.0, 25.0, 35.0);
    }

    private ChargingWindowService serviceAt(String now) {
        Clock fixedClock = Clock.fixed(Instant.parse(now), ZoneOffset.UTC);
        return new ChargingWindowService(nesoClient, fixedClock);
    }

    private void givenNesoReturns(List<IntervalGenerationMix> intervals) {
        given(nesoClient.getIntervalGenerationMix(any(), any())).willReturn(new NesoGenerationMixResponse(intervals));
    }

    private static List<IntervalGenerationMix> intervalsWithWind(String from, double... windPercentages) {
        List<IntervalGenerationMix> intervals = new ArrayList<>();
        OffsetDateTime start = OffsetDateTime.parse(from);
        for (double wind : windPercentages) {
            intervals.add(new IntervalGenerationMix(start, start.plusMinutes(30),
                    List.of(fuel("wind", wind), fuel("gas", 100 - wind))));
            start = start.plusMinutes(30);
        }
        return intervals;
    }

    private static IntervalGenerationMix interval(String from, String to, FuelGeneration... fuels) {
        return new IntervalGenerationMix(OffsetDateTime.parse(from), OffsetDateTime.parse(to), List.of(fuels));
    }

    private static FuelGeneration fuel(String name, double percentage) {
        return new FuelGeneration(name, percentage);
    }
}
