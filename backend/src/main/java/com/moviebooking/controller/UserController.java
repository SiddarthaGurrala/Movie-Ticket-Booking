package com.moviebooking.controller;

import com.moviebooking.dto.response.UserResponse;
import com.moviebooking.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // Get logged-in user profile
    @GetMapping("/users/me")
    public ResponseEntity<UserResponse> getCurrentUser() {
        return ResponseEntity.ok(
                userService.getCurrentUser()
        );
    }

    // Admin: Get all users
    @GetMapping("/admin/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(
                userService.getAllUsers()
        );
    }

    // Admin: Get user by ID
    @GetMapping("/admin/users/{id}")
    public ResponseEntity<UserResponse> getUserById(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                userService.getUserById(id)
        );
    }
}
