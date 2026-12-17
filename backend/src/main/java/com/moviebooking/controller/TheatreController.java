package com.moviebooking.controller;

import com.moviebooking.dto.request.TheatreRequest;
import com.moviebooking.dto.response.TheatreResponse;
import com.moviebooking.service.TheatreService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/theatres")
@RequiredArgsConstructor
public class TheatreController {

    private final TheatreService theatreService;

    // Admin: Create theatre
    @PostMapping
    public ResponseEntity<TheatreResponse> createTheatre(
            @Valid @RequestBody TheatreRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(theatreService.createTheatre(request));
    }

    // Get all theatres
    @GetMapping
    public ResponseEntity<List<TheatreResponse>> getAllTheatres() {
        return ResponseEntity.ok(
                theatreService.getAllTheatres()
        );
    }

    // Get theatre by ID
    @GetMapping("/{id}")
    public ResponseEntity<TheatreResponse> getTheatreById(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                theatreService.getTheatreById(id)
        );
    }

    // Search theatres by city
    @GetMapping("/city")
    public ResponseEntity<List<TheatreResponse>> getByCity(
            @RequestParam("city") String city) {

        return ResponseEntity.ok(
                theatreService.getTheatresByCity(city)
        );
    }

    // Admin: Update theatre
    @PutMapping("/{id}")
    public ResponseEntity<TheatreResponse> updateTheatre(
            @PathVariable("id") Long id,
            @Valid @RequestBody TheatreRequest request) {

        return ResponseEntity.ok(
                theatreService.updateTheatre(id, request)
        );
    }
}
