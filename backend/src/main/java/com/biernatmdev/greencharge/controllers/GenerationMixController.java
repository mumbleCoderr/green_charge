package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.dtos.GenerationMixResponse;
import com.biernatmdev.greencharge.services.GenerationMixService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequiredArgsConstructor
@RequestMapping("/api/generation-mix")
public class GenerationMixController {
    private final GenerationMixService generationMixService;

    @GetMapping
    public GenerationMixResponse getDailyGenerationMixes() {
        return generationMixService.getDailyGenerationMixes();
    }
}
