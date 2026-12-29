package com.moviebooking.service;

import com.moviebooking.dto.request.RegisterRequest;
import com.moviebooking.dto.request.LoginRequest;
import com.moviebooking.dto.response.AuthResponse;
import com.moviebooking.dto.response.UserResponse;
import com.moviebooking.entity.User;
import com.moviebooking.enums.Role;
import com.moviebooking.exception.DuplicateResourceException;
import com.moviebooking.repository.UserRepository;
import com.moviebooking.security.JwtService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    // Registration

    @Transactional
    public UserResponse register(RegisterRequest request) {

        log.trace("Entering register method");
        log.info("User registration requested");

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        log.debug("Checking email availability");

        if (userRepository.existsByEmail(email)) {

            log.warn("Registration rejected: Email already registered");

            throw new DuplicateResourceException(
                    "Email already registered"
            );
        }

        if (request.getPassword()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            log.warn("Registration rejected: Password exceeds BCrypt limit");

            throw new IllegalArgumentException(
                    "Password exceeds BCrypt limit"
            );
        }

        log.debug("Preparing new customer account");

        User user = User.builder()
                .name(request.getName().trim())
                .email(email)
                .password(
                        passwordEncoder.encode(
                                request.getPassword()
                        )
                )
                .role(Role.CUSTOMER)
                .build();

        User savedUser = userRepository.save(user);

        log.info("User registration record saved. User ID: {}",
                savedUser.getId());

        log.trace("Exiting register method");

        return mapToUserResponse(savedUser);
    }

    // Login

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {

        log.trace("Entering login method");
        log.info("User login requested");

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        Authentication authentication;

        try {

            log.debug("Authenticating user credentials");

            authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    email,
                                    request.getPassword()
                            )
                    );

        } catch (AuthenticationException exception) {

            log.warn("Login authentication failed");

            throw exception;
        }

        UserDetails userDetails =
                (UserDetails) authentication.getPrincipal();

        User user = userRepository
                .findByEmail(userDetails.getUsername())
                .orElseThrow(() -> {

                    log.error("Authenticated user record not found");

                    return new UsernameNotFoundException(
                            "User not found"
                    );
                });

        log.debug("Generating JWT token");

        String token = jwtService.generateToken(userDetails);

        log.info("User login successful. User ID: {}",
                user.getId());

        log.trace("Exiting login method");

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .user(mapToUserResponse(user))
                .build();
    }

    // Entity to DTO mapping

    private UserResponse mapToUserResponse(User user) {

        log.trace("Mapping user entity to response DTO");

        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
    }
}