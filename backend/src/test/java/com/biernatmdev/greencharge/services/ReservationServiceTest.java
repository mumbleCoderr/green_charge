package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.dtos.CreateReservationRequest;
import com.biernatmdev.greencharge.dtos.OccupiedReservationResponse;
import com.biernatmdev.greencharge.dtos.ReservationResponse;
import com.biernatmdev.greencharge.dtos.UpdateReservationStatusRequest;
import com.biernatmdev.greencharge.entities.Charger;
import com.biernatmdev.greencharge.entities.Reservation;
import com.biernatmdev.greencharge.entities.User;
import com.biernatmdev.greencharge.exceptions.*;
import com.biernatmdev.greencharge.models.ReservationStatus;
import com.biernatmdev.greencharge.repositories.ChargerRepository;
import com.biernatmdev.greencharge.repositories.ReservationRepository;
import com.biernatmdev.greencharge.repositories.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ReservationServiceTest {
    private static final Instant NOW = Instant.parse("2026-12-08T10:00:00Z");
    private static final UUID USER_ID = UUID.fromString("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
    private static final UUID CHARGER_ID = UUID.fromString("11111111-1111-1111-1111-111111111111");
    private static final UUID RESERVATION_ID = UUID.fromString("22222222-2222-2222-2222-222222222222");

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private ChargerRepository chargerRepository;

    @Mock
    private UserRepository userRepository;

    private ReservationService reservationService;

    @BeforeEach
    void setUp() {
        Clock fixedClock = Clock.fixed(NOW, ZoneOffset.UTC);
        reservationService = new ReservationService(reservationRepository, chargerRepository, userRepository, fixedClock);
    }

    @Test
    void shouldCreateActiveReservationWithEndCalculatedFromHours() {
        Instant startsAt = Instant.parse("2026-12-10T14:30:00Z");
        Instant endsAt = Instant.parse("2026-12-10T16:30:00Z");
        given(chargerRepository.findById(CHARGER_ID)).willReturn(Optional.of(charger()));
        given(reservationRepository.existsOverlapping(CHARGER_ID, ReservationStatus.ACTIVE, startsAt, endsAt)).willReturn(false);
        given(userRepository.findById(USER_ID)).willReturn(Optional.of(new User()));
        given(reservationRepository.saveAndFlush(any(Reservation.class))).willAnswer(invocation -> invocation.getArgument(0));

        ReservationResponse response = reservationService.createReservation(USER_ID, new CreateReservationRequest(CHARGER_ID, startsAt, 2));

        assertThat(response.startsAt()).isEqualTo(startsAt);
        assertThat(response.endsAt()).isEqualTo(endsAt);
        assertThat(response.status()).isEqualTo(ReservationStatus.ACTIVE);
        assertThat(response.charger().code()).isEqualTo("GC-LON-01");
    }

    @Test
    void shouldRejectReservationStartingInThePast() {
        CreateReservationRequest request = new CreateReservationRequest(CHARGER_ID, Instant.parse("2026-12-08T09:30:00Z"), 1);

        assertThatThrownBy(() -> reservationService.createReservation(USER_ID, request))
                .isInstanceOf(InvalidReservationException.class);

        verifyNoInteractions(reservationRepository, chargerRepository, userRepository);
    }

    @Test
    void shouldRejectReservationStartingExactlyNow() {
        CreateReservationRequest request = new CreateReservationRequest(CHARGER_ID, NOW, 1);

        assertThatThrownBy(() -> reservationService.createReservation(USER_ID, request))
                .isInstanceOf(InvalidReservationException.class);
    }

    @ParameterizedTest
    @ValueSource(strings = {"2026-12-10T14:17:00Z", "2026-12-10T14:30:05Z"})
    void shouldRejectReservationNotStartingAtFullOrHalfHour(String startsAt) {
        CreateReservationRequest request = new CreateReservationRequest(CHARGER_ID, Instant.parse(startsAt), 1);

        assertThatThrownBy(() -> reservationService.createReservation(USER_ID, request))
                .isInstanceOf(InvalidReservationException.class)
                .hasMessageContaining("full or half hour");
    }

    @Test
    void shouldThrowWhenChargerDoesNotExist() {
        given(chargerRepository.findById(CHARGER_ID)).willReturn(Optional.empty());
        CreateReservationRequest request = new CreateReservationRequest(CHARGER_ID, Instant.parse("2026-12-10T14:00:00Z"), 1);

        assertThatThrownBy(() -> reservationService.createReservation(USER_ID, request))
                .isInstanceOf(ChargerNotFoundException.class);

        verify(reservationRepository, never()).saveAndFlush(any());
    }

    @Test
    void shouldThrowWhenTermOverlapsActiveReservation() {
        given(chargerRepository.findById(CHARGER_ID)).willReturn(Optional.of(charger()));
        given(reservationRepository.existsOverlapping(any(), any(), any(), any())).willReturn(true);
        CreateReservationRequest request = new CreateReservationRequest(CHARGER_ID, Instant.parse("2026-12-10T14:00:00Z"), 1);

        assertThatThrownBy(() -> reservationService.createReservation(USER_ID, request))
                .isInstanceOf(ReservationConflictException.class)
                .hasMessageContaining("GC-LON-01");

        verify(reservationRepository, never()).saveAndFlush(any());
    }

    @Test
    void shouldTranslateDatabaseOverlapErrorToReservationConflict() {
        given(chargerRepository.findById(CHARGER_ID)).willReturn(Optional.of(charger()));
        given(reservationRepository.existsOverlapping(any(), any(), any(), any())).willReturn(false);
        given(userRepository.findById(USER_ID)).willReturn(Optional.of(new User()));
        given(reservationRepository.saveAndFlush(any(Reservation.class)))
                .willThrow(new DataIntegrityViolationException("no_overlapping_active_reservations"));
        CreateReservationRequest request = new CreateReservationRequest(CHARGER_ID, Instant.parse("2026-12-10T14:00:00Z"), 1);

        assertThatThrownBy(() -> reservationService.createReservation(USER_ID, request))
                .isInstanceOf(ReservationConflictException.class);
    }

    @Test
    void shouldReturnUserReservationsInRepositoryOrder() {
        given(reservationRepository.findAllByUserIdWithCharger(USER_ID)).willReturn(List.of(
                reservation(ReservationStatus.ACTIVE, Instant.parse("2026-12-12T10:00:00Z")),
                reservation(ReservationStatus.CANCELLED, Instant.parse("2026-12-11T10:00:00Z"))));

        List<ReservationResponse> reservations = reservationService.getUserReservations(USER_ID);

        assertThat(reservations).extracting(ReservationResponse::status)
                .containsExactly(ReservationStatus.ACTIVE, ReservationStatus.CANCELLED);
    }

    @Test
    void shouldCancelActiveReservationThatHasNotStarted() {
        Reservation reservation = reservation(ReservationStatus.ACTIVE, Instant.parse("2026-12-10T14:00:00Z"));
        given(reservationRepository.findByIdAndUserIdWithCharger(RESERVATION_ID, USER_ID)).willReturn(Optional.of(reservation));

        ReservationResponse response = reservationService.updateReservationStatus(
                USER_ID, RESERVATION_ID, new UpdateReservationStatusRequest(ReservationStatus.CANCELLED));

        assertThat(response.status()).isEqualTo(ReservationStatus.CANCELLED);
        verify(reservationRepository).save(reservation);
    }

    @Test
    void shouldThrowWhenReservationDoesNotExistOrBelongsToAnotherUser() {
        given(reservationRepository.findByIdAndUserIdWithCharger(RESERVATION_ID, USER_ID)).willReturn(Optional.empty());

        assertThatThrownBy(() -> reservationService.updateReservationStatus(
                USER_ID, RESERVATION_ID, new UpdateReservationStatusRequest(ReservationStatus.CANCELLED)))
                .isInstanceOf(ReservationNotFoundException.class);
    }

    @Test
    void shouldRejectCancellingAlreadyCancelledReservation() {
        given(reservationRepository.findByIdAndUserIdWithCharger(RESERVATION_ID, USER_ID))
                .willReturn(Optional.of(reservation(ReservationStatus.CANCELLED, Instant.parse("2026-12-10T14:00:00Z"))));

        assertThatThrownBy(() -> reservationService.updateReservationStatus(
                USER_ID, RESERVATION_ID, new UpdateReservationStatusRequest(ReservationStatus.CANCELLED)))
                .isInstanceOf(InvalidReservationStatusChangeException.class);

        verify(reservationRepository, never()).save(any());
    }

    @Test
    void shouldRejectChangingStatusOfActiveReservationToActive() {
        given(reservationRepository.findByIdAndUserIdWithCharger(RESERVATION_ID, USER_ID))
                .willReturn(Optional.of(reservation(ReservationStatus.ACTIVE, Instant.parse("2026-12-10T14:00:00Z"))));

        assertThatThrownBy(() -> reservationService.updateReservationStatus(
                USER_ID, RESERVATION_ID, new UpdateReservationStatusRequest(ReservationStatus.ACTIVE)))
                .isInstanceOf(InvalidReservationStatusChangeException.class);
    }

    @Test
    void shouldRejectCancellingReservationThatHasAlreadyStarted() {
        given(reservationRepository.findByIdAndUserIdWithCharger(RESERVATION_ID, USER_ID))
                .willReturn(Optional.of(reservation(ReservationStatus.ACTIVE, Instant.parse("2026-12-08T09:00:00Z"))));

        assertThatThrownBy(() -> reservationService.updateReservationStatus(
                USER_ID, RESERVATION_ID, new UpdateReservationStatusRequest(ReservationStatus.CANCELLED)))
                .isInstanceOf(InvalidReservationStatusChangeException.class)
                .hasMessageContaining("already started");
    }

    @Test
    void shouldReturnOccupiedReservationsOfCharger() {
        given(chargerRepository.existsById(CHARGER_ID)).willReturn(true);
        given(reservationRepository.findOccupiedByChargerId(CHARGER_ID, ReservationStatus.ACTIVE, NOW)).willReturn(List.of(
                reservation(ReservationStatus.ACTIVE, Instant.parse("2026-12-10T14:00:00Z")),
                reservation(ReservationStatus.ACTIVE, Instant.parse("2026-12-11T09:30:00Z"))));

        List<OccupiedReservationResponse> occupied = reservationService.getOccupiedReservations(CHARGER_ID);

        assertThat(occupied).extracting(OccupiedReservationResponse::startsAt).containsExactly(
                Instant.parse("2026-12-10T14:00:00Z"),
                Instant.parse("2026-12-11T09:30:00Z"));
        assertThat(occupied).extracting(OccupiedReservationResponse::endsAt).containsExactly(
                Instant.parse("2026-12-10T15:00:00Z"),
                Instant.parse("2026-12-11T10:30:00Z"));
    }

    @Test
    void shouldReturnEmptyListWhenChargerHasNoOccupiedReservations() {
        given(chargerRepository.existsById(CHARGER_ID)).willReturn(true);
        given(reservationRepository.findOccupiedByChargerId(CHARGER_ID, ReservationStatus.ACTIVE, NOW)).willReturn(List.of());

        assertThat(reservationService.getOccupiedReservations(CHARGER_ID)).isEmpty();
    }

    @Test
    void shouldThrowWhenChargerOfOccupiedReservationsDoesNotExist() {
        given(chargerRepository.existsById(CHARGER_ID)).willReturn(false);

        assertThatThrownBy(() -> reservationService.getOccupiedReservations(CHARGER_ID))
                .isInstanceOf(ChargerNotFoundException.class);

        verifyNoInteractions(reservationRepository);
    }

    private static Charger charger() {
        Charger charger = new Charger();
        charger.setChargerId(CHARGER_ID);
        charger.setName("Source London Charging Station");
        charger.setCode("GC-LON-01");
        charger.setAddress("1 Southampton St, WC2R 0LR");
        charger.setCity("London");
        charger.setLatitude(new BigDecimal("51.511013"));
        charger.setLongitude(new BigDecimal("-0.121981"));
        return charger;
    }

    private static Reservation reservation(ReservationStatus status, Instant startsAt) {
        Reservation reservation = new Reservation();
        reservation.setReservationId(RESERVATION_ID);
        reservation.setCharger(charger());
        reservation.setStartsAt(startsAt);
        reservation.setEndsAt(startsAt.plusSeconds(3600));
        reservation.setStatus(status);
        return reservation;
    }
}
