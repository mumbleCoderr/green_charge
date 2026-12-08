package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.config.SecurityConfig;
import com.biernatmdev.greencharge.dtos.ChargingWindowResponse;
import com.biernatmdev.greencharge.exceptions.ForecastUnavailableException;
import com.biernatmdev.greencharge.services.ChargingWindowService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = ChargingWindowController.class, properties = "jwt.secret=test-secret-that-is-at-least-32-bytes-long")
@Import(SecurityConfig.class)
public class ChargingWindowControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ChargingWindowService chargingWindowService;

    @Test
    void shouldReturnBestChargingWindow() throws Exception {
        given(chargingWindowService.calculateBestChargingWindow(1)).willReturn(new ChargingWindowResponse(
                Instant.parse("2026-12-09T04:30:00Z"), Instant.parse("2026-12-09T05:30:00Z"), 81.8));

        mockMvc.perform(get("/api/charging-windows/best").param("hours", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.startsAt").value("2026-12-09T04:30:00Z"))
                .andExpect(jsonPath("$.endsAt").value("2026-12-09T05:30:00Z"))
                .andExpect(jsonPath("$.cleanEnergyPercentage").value(81.8));
    }

    @Test
    void shouldReturnAllChargingWindows() throws Exception {
        given(chargingWindowService.calculateAllChargingWindows(1)).willReturn(List.of(
                new ChargingWindowResponse(Instant.parse("2026-12-09T04:00:00Z"), Instant.parse("2026-12-09T05:00:00Z"), 70.0),
                new ChargingWindowResponse(Instant.parse("2026-12-09T04:30:00Z"), Instant.parse("2026-12-09T05:30:00Z"), 81.8)));

        mockMvc.perform(get("/api/charging-windows").param("hours", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[1].startsAt").value("2026-12-09T04:30:00Z"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "7", "abc"})
    void shouldReturnBadRequestForInvalidHours(String hours) throws Exception {
        mockMvc.perform(get("/api/charging-windows/best").param("hours", hours))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON));

        verifyNoInteractions(chargingWindowService);
    }

    @Test
    void shouldReturnBadRequestWhenHoursAreMissing() throws Exception {
        mockMvc.perform(get("/api/charging-windows/best"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(chargingWindowService);
    }

    @Test
    void shouldReturnServiceUnavailableWhenForecastIsUnavailable() throws Exception {
        given(chargingWindowService.calculateBestChargingWindow(2))
                .willThrow(new ForecastUnavailableException("Not enough forecast data for a 2 hour window"));

        mockMvc.perform(get("/api/charging-windows/best").param("hours", "2"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Not enough forecast data for a 2 hour window"));
    }

    @Test
    void shouldHideDetailsOfUnexpectedError() throws Exception {
        given(chargingWindowService.calculateBestChargingWindow(1))
                .willThrow(new RuntimeException("secret internal details"));

        mockMvc.perform(get("/api/charging-windows/best").param("hours", "1"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.detail").value("Unexpected server error"));
    }
}
