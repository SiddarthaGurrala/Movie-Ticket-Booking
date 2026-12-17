package com.moviebooking.service;

import com.moviebooking.dto.request.SeatRequest;
import com.moviebooking.dto.response.SeatResponse;
import com.moviebooking.entity.Screen;
import com.moviebooking.entity.Seat;
import com.moviebooking.entity.ShowSeat;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.exception.DuplicateResourceException;
import com.moviebooking.repository.ScreenRepository;
import com.moviebooking.repository.SeatRepository;
import com.moviebooking.repository.ShowRepository;
import com.moviebooking.repository.ShowSeatRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeatService {

    private final SeatRepository seatRepository;
    private final ScreenRepository screenRepository;
    private final ShowRepository showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final EntityManager entityManager;

    @Transactional
    public SeatResponse createSeat(SeatRequest request) {

        Screen screen = entityManager.find(
                Screen.class,
                request.getScreenId(),
                LockModeType.PESSIMISTIC_WRITE
        );

        if (screen == null) {
            throw new ResourceNotFoundException(
                    "Screen not found"
            );
        }

        if (!showRepository.findByScreenId(
                screen.getId()).isEmpty()) {

            throw new IllegalArgumentException(
                "Cannot change seat layout after scheduling shows"
            );
        }

        if (seatRepository.existsByScreenIdAndSeatNumber(
                screen.getId(),
                request.getSeatNumber())) {

            throw new DuplicateResourceException(
                    "Seat already exists in this screen"
            );
        }

        Seat seat = Seat.builder()
                .seatNumber(request.getSeatNumber())
                .screen(screen)
                .build();

        return mapPhysicalSeat(
                seatRepository.save(seat)
        );
    }

    public List<SeatResponse> getSeatsByScreen(
            Long screenId) {

        if (!screenRepository.existsById(screenId)) {
            throw new ResourceNotFoundException(
                    "Screen not found"
            );
        }

        return seatRepository.findByScreenId(screenId)
                .stream()
                .map(this::mapPhysicalSeat)
                .toList();
    }

    public List<SeatResponse> getSeatsByShow(Long showId) {

        if (!showRepository.existsById(showId)) {
            throw new ResourceNotFoundException(
                    "Show not found"
            );
        }

        return showSeatRepository.findByShowId(showId)
                .stream()
                .map(this::mapShowSeat)
                .toList();
    }

    private SeatResponse mapPhysicalSeat(Seat seat) {

        return SeatResponse.builder()
                .seatId(seat.getId())
                .seatNumber(seat.getSeatNumber())
                .build();
    }

    private SeatResponse mapShowSeat(ShowSeat showSeat) {

        return SeatResponse.builder()
                .id(showSeat.getId())
                .seatId(showSeat.getSeat().getId())
                .seatNumber(
                    showSeat.getSeat().getSeatNumber()
                )
                .showId(showSeat.getShow().getId())
                .status(showSeat.getStatus())
                .build();
    }
}
