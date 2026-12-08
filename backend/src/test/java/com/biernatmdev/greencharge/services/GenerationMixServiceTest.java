package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.clients.NesoClient;
import com.biernatmdev.greencharge.dtos.GenerationMixResponse;
import com.biernatmdev.greencharge.dtos.GenerationMixResponse.DailyGenerationMix;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse.FuelGeneration;
import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse.IntervalGenerationMix;
import com.biernatmdev.greencharge.exceptions.ForecastUnavailableException;
import org.junit.jupiter.api.BeforeEach;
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

@ExtendWith(MockitoExtension.class)
public class GenerationMixServiceTest {
    private static final ZoneId ZONE_UK = ZoneId.of("Europe/London");

    @Mock
    private NesoClient nesoClient;

    private GenerationMixService generationMixService;

    @BeforeEach
    void setUp(){
        Clock fixedClock = Clock.fixed(Instant.parse("2026-12-07T10:00:00Z"), ZoneOffset.UTC);
        generationMixService = new GenerationMixService(nesoClient, fixedClock, ZONE_UK);
    }

    @Test
    void shouldCalculateAverageFuelGenerationMixAndCleanEnergyByDay(){
        given(nesoClient.getIntervalGenerationMix(any(), any())).willReturn(new NesoGenerationMixResponse(List.of(
                interval("2026-12-07T00:00Z", "2026-12-07T00:30Z", fuel("wind", 40), fuel("gas", 60)),
                interval("2026-12-07T00:30Z", "2026-12-07T01:00Z", fuel("wind", 20), fuel("gas", 80))
        )));

        GenerationMixResponse response = generationMixService.getDailyGenerationMixes();

        DailyGenerationMix today = response.dailyGenerationMixes().getFirst();
        assertThat(today.date()).isEqualTo(LocalDate.of(2026, 12, 7));
        assertThat(percentageOf(today, "wind")).isCloseTo(30.0, within(0.001));
        assertThat(percentageOf(today, "gas")).isCloseTo(70.0, within(0.001));
        assertThat(today.cleanEnergyPercentage()).isCloseTo(30.0, within(0.001));
    }

    @Test
    void shouldIgnoreIntervalThatStartsBeforeToday() {
        given(nesoClient.getIntervalGenerationMix(any(), any())).willReturn(new NesoGenerationMixResponse(List.of(
                interval("2026-12-06T23:30Z", "2026-12-07T00:00Z", fuel("wind", 100), fuel("gas", 0)),
                interval("2026-12-07T00:00Z", "2026-12-07T00:30Z", fuel("wind", 20), fuel("gas", 80))
        )));

        GenerationMixResponse response = generationMixService.getDailyGenerationMixes();

        assertThat(response.dailyGenerationMixes()).hasSize(3);
        DailyGenerationMix today = response.dailyGenerationMixes().getFirst();
        assertThat(today.date()).isEqualTo(LocalDate.of(2026, 12, 7));
        assertThat(percentageOf(today, "wind")).isCloseTo(20.0, within(0.001));
        assertThat(percentageOf(today, "gas")).isCloseTo(80.0, within(0.001));
    }

    @Test
    void shouldAssignIntervalStartingAtMidnightToNewDay() {
        GenerationMixService generationMixService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(List.of(
                interval("2026-12-07T23:30Z", "2026-12-08T00:00Z", fuel("wind", 10)),
                interval("2026-12-08T00:00Z", "2026-12-08T00:30Z", fuel("wind", 90))
        ));

        List<DailyGenerationMix> days = generationMixService.getDailyGenerationMixes().dailyGenerationMixes();

        assertThat(percentageOf(days.get(0), "wind")).isCloseTo(10.0, within(0.001));
        assertThat(days.get(0).endsAt()).isEqualTo(Instant.parse("2026-12-08T00:00:00Z"));
        assertThat(percentageOf(days.get(1), "wind")).isCloseTo(90.0, within(0.001));
    }

    @Test
    void shouldMarkLastDayAsNotFullWhenForecastEndsBeforeMidnight() {
        GenerationMixService generationMixService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervals("2026-12-07T00:00Z", "2026-12-09T12:00Z", fuel("wind", 50), fuel("gas", 50)));

        List<DailyGenerationMix> days = generationMixService.getDailyGenerationMixes().dailyGenerationMixes();

        assertThat(days.get(0).isFullDay()).isTrue();
        assertThat(days.get(1).isFullDay()).isTrue();
        assertThat(days.get(2).isFullDay()).isFalse();
        assertThat(days.get(2).endsAt()).isEqualTo(Instant.parse("2026-12-09T12:00:00Z"));
    }

    @Test
    void shouldReturnEmptyDayWhenThereIsNoDataForIt() {
        GenerationMixService generationMixService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(intervals("2026-12-07T00:00Z", "2026-12-09T00:00Z", fuel("wind", 50), fuel("gas", 50)));

        DailyGenerationMix lastDay = generationMixService.getDailyGenerationMixes().dailyGenerationMixes().get(2);

        assertThat(lastDay.date()).isEqualTo(LocalDate.of(2026, 12, 9));
        assertThat(lastDay.dailyFuelGenerations()).isEmpty();
        assertThat(lastDay.cleanEnergyPercentage()).isNull();
        assertThat(lastDay.isFullDay()).isFalse();
        assertThat(lastDay.endsAt()).isNull();
    }

    @Test
    void shouldThrowWhenNesoReturnsNoData() {
        GenerationMixService generationMixService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(List.of());

        assertThatThrownBy(generationMixService::getDailyGenerationMixes)
                .isInstanceOf(ForecastUnavailableException.class);
    }

    @Test
    void shouldTreatSpringClockChangeDayWith46IntervalsAsFullDay() {
        GenerationMixService generationMixService = serviceAt("2027-03-28T10:00:00Z");
        givenNesoReturns(intervals("2027-03-28T00:00Z", "2027-03-28T23:00Z", fuel("wind", 50), fuel("gas", 50)));

        DailyGenerationMix today = generationMixService.getDailyGenerationMixes().dailyGenerationMixes().getFirst();

        assertThat(today.date()).isEqualTo(LocalDate.of(2027, 3, 28));
        assertThat(today.isFullDay()).isTrue();
        assertThat(today.endsAt()).isEqualTo(Instant.parse("2027-03-28T23:00:00Z"));
    }

    @Test
    void shouldTreatAutumnClockChangeDayWith50IntervalsAsFullDay() {
        GenerationMixService generationMixService = serviceAt("2027-10-31T10:00:00Z");
        givenNesoReturns(intervals("2027-10-30T23:00Z", "2027-11-01T00:00Z", fuel("wind", 50), fuel("gas", 50)));

        DailyGenerationMix today = generationMixService.getDailyGenerationMixes().dailyGenerationMixes().getFirst();

        assertThat(today.date()).isEqualTo(LocalDate.of(2027, 10, 31));
        assertThat(today.isFullDay()).isTrue();
        assertThat(today.endsAt()).isEqualTo(Instant.parse("2027-11-01T00:00:00Z"));
    }

    @Test
    void shouldGroupIntervalsByUkDateDuringSummerTime() {
        GenerationMixService generationMixService = serviceAt("2027-07-15T10:00:00Z");
        givenNesoReturns(List.of(
                interval("2027-07-14T23:00Z", "2027-07-14T23:30Z", fuel("wind", 10)),
                interval("2027-07-15T22:30Z", "2027-07-15T23:00Z", fuel("wind", 30)),
                interval("2027-07-15T23:00Z", "2027-07-15T23:30Z", fuel("wind", 90))
        ));

        List<DailyGenerationMix> days = generationMixService.getDailyGenerationMixes().dailyGenerationMixes();

        assertThat(days.get(0).date()).isEqualTo(LocalDate.of(2027, 7, 15));
        assertThat(percentageOf(days.get(0), "wind")).isCloseTo(20.0, within(0.001));
        assertThat(percentageOf(days.get(1), "wind")).isCloseTo(90.0, within(0.001));
    }

    @Test
    void shouldCountOnlyCleanFuelsInCleanEnergyPercentage() {
        GenerationMixService generationMixService = serviceAt("2026-12-07T10:00:00Z");
        givenNesoReturns(List.of(
                interval("2026-12-07T00:00Z", "2026-12-07T00:30Z",
                        fuel("biomass", 5), fuel("coal", 1), fuel("gas", 30),
                        fuel("hydro", 2), fuel("imports", 7), fuel("nuclear", 15),
                        fuel("other", 3), fuel("solar", 10), fuel("wind", 27))
        ));

        DailyGenerationMix today = generationMixService.getDailyGenerationMixes().dailyGenerationMixes().getFirst();

        assertThat(today.cleanEnergyPercentage()).isCloseTo(59.0, within(0.001));
    }

    private static IntervalGenerationMix interval(String from, String to, FuelGeneration... fuels) {
        return new IntervalGenerationMix(OffsetDateTime.parse(from), OffsetDateTime.parse(to), List.of(fuels));
    }

    private static FuelGeneration fuel(String name, double percentage) {
        return new FuelGeneration(name, percentage);
    }

    private static double percentageOf(DailyGenerationMix day, String fuelName) {
        return day.dailyFuelGenerations().stream()
                .filter(fuel -> fuel.fuelName().equals(fuelName))
                .findFirst()
                .orElseThrow()
                .percentage();
    }

    private GenerationMixService serviceAt(String now) {
        Clock fixedClock = Clock.fixed(Instant.parse(now), ZoneOffset.UTC);
        return new GenerationMixService(nesoClient, fixedClock, ZONE_UK);
    }

    private void givenNesoReturns(List<IntervalGenerationMix> intervals) {
        given(nesoClient.getIntervalGenerationMix(any(), any())).willReturn(new NesoGenerationMixResponse(intervals));
    }

    private static List<IntervalGenerationMix> intervals(String from, String to, FuelGeneration... fuels) {
        List<IntervalGenerationMix> intervals = new ArrayList<>();
        OffsetDateTime end = OffsetDateTime.parse(to);
        for (OffsetDateTime start = OffsetDateTime.parse(from); start.isBefore(end); start = start.plusMinutes(30)) {
            intervals.add(new IntervalGenerationMix(start, start.plusMinutes(30), List.of(fuels)));
        }
        return intervals;
    }
}
