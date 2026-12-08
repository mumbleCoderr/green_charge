package com.biernatmdev.greencharge.dtos;

import com.biernatmdev.greencharge.models.ReservationStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateReservationStatusRequest(@NotNull ReservationStatus status) {}
