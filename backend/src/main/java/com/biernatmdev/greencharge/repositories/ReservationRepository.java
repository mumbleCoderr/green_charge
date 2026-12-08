package com.biernatmdev.greencharge.repositories;

import com.biernatmdev.greencharge.entities.Reservation;
import com.biernatmdev.greencharge.models.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ReservationRepository extends JpaRepository<Reservation, UUID> {
    @Query("""
            SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END
            FROM Reservation r
            WHERE r.charger.chargerId = :chargerId
              AND r.status = :status
              AND r.startsAt < :endsAt
              AND r.endsAt > :startsAt
            """)
    boolean existsOverlapping(@Param("chargerId") UUID chargerId,
                              @Param("status") ReservationStatus status,
                              @Param("startsAt") Instant startsAt,
                              @Param("endsAt") Instant endsAt);

    @Query("""
            SELECT r FROM Reservation r
            JOIN FETCH r.charger
            WHERE r.user.userId = :userId
            ORDER BY r.startsAt DESC
            """)
    List<Reservation> findAllByUserIdWithCharger(@Param("userId") UUID userId);

    @Query("""
            SELECT r FROM Reservation r
            JOIN FETCH r.charger
            WHERE r.reservationId = :reservationId
              AND r.user.userId = :userId
            """)
    Optional<Reservation> findByIdAndUserIdWithCharger(@Param("reservationId") UUID reservationId,
                                                       @Param("userId") UUID userId);

    @Query("""
            SELECT r FROM Reservation r
            WHERE r.charger.chargerId = :chargerId
              AND r.status = :status
              AND r.endsAt > :now
            ORDER BY r.startsAt
            """)
    List<Reservation> findOccupiedByChargerId(@Param("chargerId") UUID chargerId,
                                              @Param("status") ReservationStatus status,
                                              @Param("now") Instant now);
}
