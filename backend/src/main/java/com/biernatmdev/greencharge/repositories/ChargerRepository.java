package com.biernatmdev.greencharge.repositories;

import com.biernatmdev.greencharge.entities.Charger;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ChargerRepository extends JpaRepository<Charger, UUID> {

}
