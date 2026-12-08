package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.config.SecurityConfig;
import com.biernatmdev.greencharge.dtos.ChargerResponse;
import com.biernatmdev.greencharge.dtos.CreateReservationRequest;
import com.biernatmdev.greencharge.dtos.ReservationResponse;
import com.biernatmdev.greencharge.dtos.UpdateReservationStatusRequest;
import com.biernatmdev.greencharge.exceptions.ReservationConflictException;
import com.biernatmdev.greencharge.exceptions.ReservationNotFoundException;
import com.biernatmdev.greencharge.models.ReservationStatus;
import com.biernatmdev.greencharge.services.ReservationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = ReservationController.class, properties = "jwt.secret=test-secret-that-is-at-least-32-bytes-long")
@Import(SecurityConfig.class)
public class ReservationControllerTest {
    private static final UUID USER_ID = UUID.fromString("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
    private static final UUID RESERVATION_ID = UUID.fromString("22222222-2222-2222-2222-222222222222");
    private static final String CREATE_BODY = """
            { "chargerId": "11111111-1111-1111-1111-111111111111", "startsAt": "2026-12-10T14:00:00Z", "hours": 2 }
            """;
    private static final String CANCEL_BODY = """
            { "status": "CANCELLED" }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ReservationService reservationService;

    @Test
    void shouldCreateReservationForUserFromToken() throws Exception {
        given(reservationService.createReservation(eq(USER_ID), any(CreateReservationRequest.class)))
                .willReturn(reservationResponse(ReservationStatus.ACTIVE));

        mockMvc.perform(post("/api/reservations").with(userToken())
                        .contentType(MediaType.APPLICATION_JSON).content(CREATE_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.charger.code").value("GC-LON-01"))
                .andExpect(jsonPath("$.endsAt").value("2026-12-10T16:00:00Z"));
    }

    @Test
    void shouldRejectReservationWithoutToken() throws Exception {
        mockMvc.perform(post("/api/reservations").contentType(MediaType.APPLICATION_JSON).content(CREATE_BODY))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(reservationService);
    }

    @Test
    void shouldReturnBadRequestForInvalidCreateRequest() throws Exception {
        String invalidBody = """
                { "startsAt": "2026-12-10T14:00:00Z", "hours": 7 }
                """;

        mockMvc.perform(post("/api/reservations").with(userToken())
                        .contentType(MediaType.APPLICATION_JSON).content(invalidBody))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(reservationService);
    }

    @Test
    void shouldReturnConflictWhenTermIsTaken() throws Exception {
        given(reservationService.createReservation(eq(USER_ID), any(CreateReservationRequest.class)))
                .willThrow(new ReservationConflictException("Charger GC-LON-01 is already reserved at this time"));

        mockMvc.perform(post("/api/reservations").with(userToken())
                        .contentType(MediaType.APPLICATION_JSON).content(CREATE_BODY))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Charger GC-LON-01 is already reserved at this time"));
    }

    @Test
    void shouldReturnReservationsOfUserFromToken() throws Exception {
        given(reservationService.getUserReservations(USER_ID))
                .willReturn(List.of(reservationResponse(ReservationStatus.ACTIVE), reservationResponse(ReservationStatus.CANCELLED)));

        mockMvc.perform(get("/api/reservations").with(userToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[1].status").value("CANCELLED"));
    }

    @Test
    void shouldCancelReservation() throws Exception {
        given(reservationService.updateReservationStatus(eq(USER_ID), eq(RESERVATION_ID), any(UpdateReservationStatusRequest.class)))
                .willReturn(reservationResponse(ReservationStatus.CANCELLED));

        mockMvc.perform(patch("/api/reservations/" + RESERVATION_ID).with(userToken())
                        .contentType(MediaType.APPLICATION_JSON).content(CANCEL_BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test
    void shouldReturnNotFoundWhenReservationDoesNotExist() throws Exception {
        given(reservationService.updateReservationStatus(eq(USER_ID), eq(RESERVATION_ID), any(UpdateReservationStatusRequest.class)))
                .willThrow(new ReservationNotFoundException("Reservation " + RESERVATION_ID + " does not exist"));

        mockMvc.perform(patch("/api/reservations/" + RESERVATION_ID).with(userToken())
                        .contentType(MediaType.APPLICATION_JSON).content(CANCEL_BODY))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturnBadRequestForUnknownStatus() throws Exception {
        mockMvc.perform(patch("/api/reservations/" + RESERVATION_ID).with(userToken())
                        .contentType(MediaType.APPLICATION_JSON).content("{ \"status\": \"FOO\" }"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(reservationService);
    }

    @Test
    void shouldReturnBadRequestForInvalidReservationId() throws Exception {
        mockMvc.perform(patch("/api/reservations/not-a-uuid").with(userToken())
                        .contentType(MediaType.APPLICATION_JSON).content(CANCEL_BODY))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(reservationService);
    }

    private static org.springframework.test.web.servlet.request.RequestPostProcessor userToken() {
        return jwt().jwt(token -> token.subject(USER_ID.toString()));
    }

    private static ReservationResponse reservationResponse(ReservationStatus status) {
        ChargerResponse charger = new ChargerResponse(
                UUID.fromString("11111111-1111-1111-1111-111111111111"), "Source London Charging Station", "GC-LON-01",
                "1 Southampton St, WC2R 0LR", "London", new BigDecimal("51.511013"), new BigDecimal("-0.121981"));
        return new ReservationResponse(RESERVATION_ID, charger,
                Instant.parse("2026-12-10T14:00:00Z"), Instant.parse("2026-12-10T16:00:00Z"),
                status, Instant.parse("2026-12-08T10:00:00Z"));
    }
}
