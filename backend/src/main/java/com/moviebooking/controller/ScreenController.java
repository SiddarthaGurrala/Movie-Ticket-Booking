package com.moviebooking.controller;

import com.moviebooking.dto.request.ScreenRequest;
import com.moviebooking.dto.response.ScreenResponse;
import com.moviebooking.service.ScreenService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/screens")
@RequiredArgsConstructor
public class ScreenController {

    private final ScreenService screenService;

    // Admin: Create screen
    @PostMapping
    public ResponseEntity<ScreenResponse> createScreen(
            @Valid @RequestBody ScreenRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(screenService.createScreen(request));
    }

    // Admin: Get all screens
    @GetMapping
    public ResponseEntity<List<ScreenResponse>> getAllScreens() {
        return ResponseEntity.ok(
                screenService.getAllScreens()
        );
    }

    // Admin: Get screen by ID
    @GetMapping("/{id}")
    public ResponseEntity<ScreenResponse> getScreenById(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                screenService.getScreenById(id)
        );
    }

    // Admin: Get screens by theatre
    @GetMapping("/theatre/{theatreId}")
    public ResponseEntity<List<ScreenResponse>> getByTheatre(
            @PathVariable("theatreId") Long theatreId) {

        return ResponseEntity.ok(
                screenService.getScreensByTheatre(theatreId)
        );
    }
}
