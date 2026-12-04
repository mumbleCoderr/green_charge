package com.biernatmdev.greencharge.repositories;

import com.biernatmdev.greencharge.entities.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ReservationRepository extends JpaRepository<Reservation, UUID> {

}
