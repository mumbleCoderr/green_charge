package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.dtos.ChargerResponse;
import com.biernatmdev.greencharge.services.ChargerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/chargers")
public class ChargerController {
    private final ChargerService chargerService;

    @GetMapping
    public List<ChargerResponse> getAllChargers(){
        return chargerService.getAllChargers();
    }
}
