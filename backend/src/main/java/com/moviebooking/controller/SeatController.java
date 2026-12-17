package com.moviebooking.controller;

import com.moviebooking.dto.request.SeatRequest;
import com.moviebooking.dto.response.SeatResponse;
import com.moviebooking.service.SeatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SeatController {

    private final SeatService seatService;

    // Admin: Create physical seat
    @PostMapping("/seats")
    public ResponseEntity<SeatResponse> createSeat(
            @Valid @RequestBody SeatRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(seatService.createSeat(request));
    }

    // Admin: Get physical seats by screen
    @GetMapping("/seats/screen/{screenId}")
    public ResponseEntity<List<SeatResponse>> getSeatsByScreen(
            @PathVariable("screenId") Long screenId) {

        return ResponseEntity.ok(
                seatService.getSeatsByScreen(screenId)
        );
    }

    // Public: Get show-specific seat availability
    @GetMapping("/shows/{showId}/seats")
    public ResponseEntity<List<SeatResponse>> getSeatsByShow(
            @PathVariable("showId") Long showId) {

        return ResponseEntity.ok(
                seatService.getSeatsByShow(showId)
        );
    }
}
