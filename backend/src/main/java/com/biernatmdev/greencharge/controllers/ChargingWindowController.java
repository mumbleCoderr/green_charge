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

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/charging-windows")
public class ChargingWindowController {
    private final ChargingWindowService chargingWindowService;

    @GetMapping("/best")
    public ChargingWindowResponse calculateBestChargingWindow(@RequestParam("hours") @Min(1) @Max(6) int hours) {
        return chargingWindowService.calculateBestChargingWindow(hours);
    }

    @GetMapping
    public List<ChargingWindowResponse> getAllChargingWindows(@RequestParam("hours") @Min(1) @Max(6) int hours){
        return chargingWindowService.calculateAllChargingWindows(hours);
    }
}
