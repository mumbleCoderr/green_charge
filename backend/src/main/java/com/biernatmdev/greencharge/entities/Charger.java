package com.biernatmdev.greencharge.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "chargers")
@Getter
@Setter
@NoArgsConstructor
public class Charger {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "charger_id", nullable = false, updatable = false)
    private UUID chargerId;

    @Column(name = "name", nullable = false, length = 128)
    private String name;

    @Column(name = "code", nullable = false, length = 32, unique = true)
    private String code;

    @Column(name = "address", nullable = false, length = 255)
    private String address;

    @Column(name = "city", nullable = false, length = 128)
    private String city;

    @Column(name = "latitude", nullable = false,  precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(name = "longitude", nullable = false, precision = 9, scale = 6)
    private BigDecimal longitude;
}
