package com.biernatmdev.greencharge.controllers;

import com.biernatmdev.greencharge.config.SecurityConfig;
import com.biernatmdev.greencharge.dtos.AuthResponse;
import com.biernatmdev.greencharge.dtos.LoginRequest;
import com.biernatmdev.greencharge.dtos.RegisterRequest;
import com.biernatmdev.greencharge.exceptions.EmailAlreadyUsedException;
import com.biernatmdev.greencharge.exceptions.InvalidCredentialsException;
import com.biernatmdev.greencharge.services.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = AuthController.class, properties = "jwt.secret=test-secret-that-is-at-least-32-bytes-long")
@Import(SecurityConfig.class)
public class AuthControllerTest {
    private static final String REGISTER_BODY = """
            { "firstName": "Jan", "lastName": "Test", "email": "jan@test.com", "password": "haslo1234" }
            """;
    private static final String LOGIN_BODY = """
            { "email": "jan@test.com", "password": "haslo1234" }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AuthService authService;

    @Test
    void shouldRegisterUserAndReturnToken() throws Exception {
        given(authService.register(any(RegisterRequest.class)))
                .willReturn(new AuthResponse("token", Instant.parse("2026-12-09T10:00:00Z")));

        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(REGISTER_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").value("token"))
                .andExpect(jsonPath("$.expiresAt").value("2026-12-09T10:00:00Z"));
    }

    @Test
    void shouldReturnBadRequestForInvalidRegisterRequest() throws Exception {
        String invalidBody = """
                { "firstName": "", "lastName": "Test", "email": "not-an-email", "password": "123" }
                """;

        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(invalidBody))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(authService);
    }

    @Test
    void shouldReturnConflictWhenEmailIsAlreadyRegistered() throws Exception {
        given(authService.register(any(RegisterRequest.class)))
                .willThrow(new EmailAlreadyUsedException("Email jan@test.com is already registered"));

        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(REGISTER_BODY))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Email jan@test.com is already registered"));
    }

    @Test
    void shouldLoginAndReturnToken() throws Exception {
        given(authService.login(any(LoginRequest.class)))
                .willReturn(new AuthResponse("token", Instant.parse("2026-12-09T10:00:00Z")));

        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(LOGIN_BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("token"));
    }

    @Test
    void shouldReturnUnauthorizedForInvalidCredentials() throws Exception {
        given(authService.login(any(LoginRequest.class)))
                .willThrow(new InvalidCredentialsException("Invalid email or password"));

        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(LOGIN_BODY))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Invalid email or password"));
    }

    @Test
    void shouldRejectProtectedEndpointWithoutToken() throws Exception {
        mockMvc.perform(get("/api/reservations"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldLetThroughProtectedEndpointWithValidToken() throws Exception {
        mockMvc.perform(get("/api/reservations").with(jwt()))
                .andExpect(status().isNotFound());
    }
}
