package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.dtos.AuthResponse;
import com.biernatmdev.greencharge.dtos.LoginRequest;
import com.biernatmdev.greencharge.dtos.RegisterRequest;
import com.biernatmdev.greencharge.entities.User;
import com.biernatmdev.greencharge.exceptions.EmailAlreadyUsedException;
import com.biernatmdev.greencharge.exceptions.InvalidCredentialsException;
import com.biernatmdev.greencharge.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {
    private static final AuthResponse TOKEN = new AuthResponse("token", Instant.parse("2026-12-09T10:00:00Z"));

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private TokenService tokenService;

    @InjectMocks
    private AuthService authService;

    @Test
    void shouldSaveNewUserWithNormalizedEmailAndHashedPassword() {
        given(userRepository.findByEmail("jan@test.com")).willReturn(Optional.empty());
        given(passwordEncoder.encode("haslo1234")).willReturn("hashed-password");
        given(userRepository.save(any(User.class))).willAnswer(invocation -> invocation.getArgument(0));
        given(tokenService.createToken(any(User.class))).willReturn(TOKEN);

        AuthResponse response = authService.register(new RegisterRequest(" Jan ", " Test ", " Jan@Test.com ", "haslo1234"));

        ArgumentCaptor<User> savedUser = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(savedUser.capture());
        assertThat(savedUser.getValue().getEmail()).isEqualTo("jan@test.com");
        assertThat(savedUser.getValue().getFirstName()).isEqualTo("Jan");
        assertThat(savedUser.getValue().getLastName()).isEqualTo("Test");
        assertThat(savedUser.getValue().getPasswordHash()).isEqualTo("hashed-password");
        assertThat(response).isEqualTo(TOKEN);
    }

    @Test
    void shouldThrowWhenEmailIsAlreadyRegistered() {
        given(userRepository.findByEmail("jan@test.com")).willReturn(Optional.of(new User()));

        assertThatThrownBy(() -> authService.register(new RegisterRequest("Jan", "Test", "jan@test.com", "haslo1234")))
                .isInstanceOf(EmailAlreadyUsedException.class);

        verify(userRepository, never()).save(any());
    }

    @Test
    void shouldReturnTokenWhenCredentialsAreValid() {
        User user = userWithPasswordHash("hashed-password");
        given(userRepository.findByEmail("jan@test.com")).willReturn(Optional.of(user));
        given(passwordEncoder.matches("haslo1234", "hashed-password")).willReturn(true);
        given(tokenService.createToken(user)).willReturn(TOKEN);

        AuthResponse response = authService.login(new LoginRequest("JAN@test.com", "haslo1234"));

        assertThat(response).isEqualTo(TOKEN);
    }

    @Test
    void shouldThrowWhenEmailIsUnknown() {
        given(userRepository.findByEmail("jan@test.com")).willReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(new LoginRequest("jan@test.com", "haslo1234")))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessage("Invalid email or password");
    }

    @Test
    void shouldThrowWhenPasswordIsWrong() {
        given(userRepository.findByEmail("jan@test.com")).willReturn(Optional.of(userWithPasswordHash("hashed-password")));
        given(passwordEncoder.matches("wrong-password", "hashed-password")).willReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("jan@test.com", "wrong-password")))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessage("Invalid email or password");

        verifyNoInteractions(tokenService);
    }

    private static User userWithPasswordHash(String passwordHash) {
        User user = new User();
        user.setEmail("jan@test.com");
        user.setPasswordHash(passwordHash);
        return user;
    }
}
