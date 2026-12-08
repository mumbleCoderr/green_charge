package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.dtos.AuthResponse;
import com.biernatmdev.greencharge.dtos.LoginRequest;
import com.biernatmdev.greencharge.dtos.RegisterRequest;
import com.biernatmdev.greencharge.services.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }
}
