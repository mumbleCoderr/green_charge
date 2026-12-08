package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.config.SecurityConfig;
import com.biernatmdev.greencharge.dtos.GenerationMixResponse;
import com.biernatmdev.greencharge.dtos.GenerationMixResponse.DailyFuelGeneration;
import com.biernatmdev.greencharge.dtos.GenerationMixResponse.DailyGenerationMix;
import com.biernatmdev.greencharge.exceptions.ForecastUnavailableException;
import com.biernatmdev.greencharge.services.GenerationMixService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = GenerationMixController.class, properties = "jwt.secret=test-secret-that-is-at-least-32-bytes-long")
@Import(SecurityConfig.class)
public class GenerationMixControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private GenerationMixService generationMixService;

    @Test
    void shouldReturnDailyGenerationMixes() throws Exception {
        given(generationMixService.getDailyGenerationMixes()).willReturn(new GenerationMixResponse(List.of(
                new DailyGenerationMix(LocalDate.of(2026, 12, 8), List.of(new DailyFuelGeneration("wind", 40.0)),
                        40.0, true, Instant.parse("2026-12-09T00:00:00Z")))));

        mockMvc.perform(get("/api/generation-mix"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dailyGenerationMixes[0].date").value("2026-12-08"))
                .andExpect(jsonPath("$.dailyGenerationMixes[0].cleanEnergyPercentage").value(40.0))
                .andExpect(jsonPath("$.dailyGenerationMixes[0].dailyFuelGenerations[0].fuelName").value("wind"));
    }

    @Test
    void shouldReturnServiceUnavailableWhenNesoFails() throws Exception {
        given(generationMixService.getDailyGenerationMixes())
                .willThrow(new ForecastUnavailableException("Could not fetch generation mix from NESO service"));

        mockMvc.perform(get("/api/generation-mix"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.detail").value("Could not fetch generation mix from NESO service"));
    }
}
