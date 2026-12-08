package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.config.SecurityConfig;
import com.biernatmdev.greencharge.dtos.ChargerResponse;
import com.biernatmdev.greencharge.dtos.OccupiedReservationResponse;
import com.biernatmdev.greencharge.exceptions.ChargerNotFoundException;
import com.biernatmdev.greencharge.services.ChargerService;
import com.biernatmdev.greencharge.services.ReservationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = ChargerController.class, properties = "jwt.secret=test-secret-that-is-at-least-32-bytes-long")
@Import(SecurityConfig.class)
public class ChargerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ChargerService chargerService;

    @MockitoBean
    private ReservationService reservationService;

    @Test
    void shouldReturnChargersWithoutToken() throws Exception {
        given(chargerService.getAllChargers()).willReturn(List.of(new ChargerResponse(
                UUID.fromString("11111111-1111-1111-1111-111111111111"),
                "Source London Charging Station", "GC-LON-01", "1 Southampton St, WC2R 0LR", "London",
                new BigDecimal("51.511013"), new BigDecimal("-0.121981"))));

        mockMvc.perform(get("/api/chargers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].chargerId").value("11111111-1111-1111-1111-111111111111"))
                .andExpect(jsonPath("$[0].code").value("GC-LON-01"))
                .andExpect(jsonPath("$[0].city").value("London"))
                .andExpect(jsonPath("$[0].latitude").value(51.511013))
                .andExpect(jsonPath("$[0].longitude").value(-0.121981));
    }

    @Test
    void shouldReturnEmptyArrayWhenThereAreNoChargers() throws Exception {
        given(chargerService.getAllChargers()).willReturn(List.of());

        mockMvc.perform(get("/api/chargers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void shouldReturnOccupiedReservationsWithoutToken() throws Exception {
        UUID chargerId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        given(reservationService.getOccupiedReservations(chargerId)).willReturn(List.of(
                new OccupiedReservationResponse(Instant.parse("2026-12-10T14:00:00Z"), Instant.parse("2026-12-10T16:00:00Z"))));

        mockMvc.perform(get("/api/chargers/" + chargerId + "/reservations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].startsAt").value("2026-12-10T14:00:00Z"))
                .andExpect(jsonPath("$[0].endsAt").value("2026-12-10T16:00:00Z"))
                .andExpect(jsonPath("$[0].reservationId").doesNotExist());
    }

    @Test
    void shouldReturnNotFoundForOccupiedReservationsOfUnknownCharger() throws Exception {
        UUID chargerId = UUID.fromString("99999999-9999-9999-9999-999999999999");
        given(reservationService.getOccupiedReservations(chargerId))
                .willThrow(new ChargerNotFoundException("Charger " + chargerId + " does not exist"));

        mockMvc.perform(get("/api/chargers/" + chargerId + "/reservations"))
                .andExpect(status().isNotFound());
    }
}
