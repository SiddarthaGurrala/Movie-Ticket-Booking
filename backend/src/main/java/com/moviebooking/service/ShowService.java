package com.moviebooking.service;

import com.moviebooking.dto.request.ShowRequest;
import com.moviebooking.dto.response.ShowResponse;

import com.moviebooking.entity.Movie;
import com.moviebooking.entity.Screen;
import com.moviebooking.entity.Seat;
import com.moviebooking.entity.Show;
import com.moviebooking.entity.ShowSeat;

import com.moviebooking.enums.SeatStatus;

import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.exception.DuplicateResourceException;

import com.moviebooking.repository.MovieRepository;
import com.moviebooking.repository.SeatRepository;
import com.moviebooking.repository.ShowRepository;
import com.moviebooking.repository.ShowSeatRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ShowService {

    private final MovieRepository movieRepository;
    private final SeatRepository seatRepository;
    private final ShowRepository showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final EntityManager entityManager;

    @Transactional
    public ShowResponse createShow(ShowRequest request) {

        // 1. Lock screen to serialize show scheduling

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

        // 2. Find movie

        Movie movie = movieRepository
                .findById(request.getMovieId())
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Movie not found"
                    )
                );

        if (!movie.isActive()) {
            throw new IllegalArgumentException(
                    "Movie is inactive"
            );
        }

        // 3. Validate show timing

        if (!request.getStartTime()
                .isAfter(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "Show must start in the future"
            );
        }

        if (!request.getEndTime()
                .isAfter(request.getStartTime())) {

            throw new IllegalArgumentException(
                    "End time must be after start time"
            );
        }

        if (request.getEndTime().isBefore(
                request.getStartTime().plusMinutes(
                    movie.getDurationMinutes()
                ))) {

            throw new IllegalArgumentException(
                    "Show duration is shorter than movie duration"
            );
        }

        // 4. Prevent overlapping shows

        boolean overlapping =
                showRepository
                .existsByScreenIdAndStartTimeLessThanAndEndTimeGreaterThan(
                    screen.getId(),
                    request.getEndTime(),
                    request.getStartTime()
                );

        if (overlapping) {

            throw new DuplicateResourceException(
                    "Screen already has a show at this time"
            );
        }

        // 5. Retrieve physical seats

        List<Seat> seats =
                seatRepository.findByScreenId(
                    screen.getId()
                );

        if (seats.isEmpty()) {
            throw new IllegalArgumentException(
                    "Screen does not contain seats"
            );
        }

        // 6. Create show

        Show show = Show.builder()
                .movie(movie)
                .screen(screen)
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .ticketPrice(request.getTicketPrice())
                .build();

        Show savedShow = showRepository.save(show);

        // 7. Initialize availability for every seat

        List<ShowSeat> showSeats = seats.stream()
                .map(seat -> ShowSeat.builder()
                        .show(savedShow)
                        .seat(seat)
                        .status(SeatStatus.AVAILABLE)
                        .build())
                .toList();

        showSeatRepository.saveAll(showSeats);

        return mapToResponse(savedShow);
    }

    public List<ShowResponse> getAllShows() {

        LocalDateTime now = LocalDateTime.now();

        return showRepository.findAll()
                .stream()
                .filter(show ->
                    show.getStartTime().isAfter(now)
                    && show.getMovie().isActive()
                )
                .map(this::mapToResponse)
                .toList();
    }

    public ShowResponse getShowById(Long id) {

        Show show = showRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Show not found"
                    )
                );

        return mapToResponse(show);
    }

    public List<ShowResponse> getShowsByMovie(Long movieId) {

        return showRepository
                .findByMovieIdAndStartTimeAfter(
                    movieId,
                    LocalDateTime.now()
                )
                .stream()
                .filter(show -> show.getMovie().isActive())
                .map(this::mapToResponse)
                .toList();
    }

    private ShowResponse mapToResponse(Show show) {

        return ShowResponse.builder()
                .id(show.getId())
                .movieId(show.getMovie().getId())
                .movieTitle(show.getMovie().getTitle())
                .screenId(show.getScreen().getId())
                .screenName(show.getScreen().getName())
                .theatreId(
                    show.getScreen().getTheatre().getId()
                )
                .theatreName(
                    show.getScreen().getTheatre().getName()
                )
                .startTime(show.getStartTime())
                .endTime(show.getEndTime())
                .ticketPrice(show.getTicketPrice())
                .build();
    }
}
