package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.dtos.ChargingWindowResponse;
import com.biernatmdev.greencharge.services.ChargingWindowService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/charging-window")
public class ChargingWindowController {
    private final ChargingWindowService chargingWindowService;

    @GetMapping
    public ChargingWindowResponse calculateBestChargingWindow(@RequestParam("hours") @Min(1) @Max(6) int hours) {
        return chargingWindowService.calculateBestChargingWindow(hours);
    }
}
