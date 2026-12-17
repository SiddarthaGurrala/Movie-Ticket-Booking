package com.moviebooking.service;

import com.moviebooking.dto.request.BookingRequest;
import com.moviebooking.dto.response.BookingResponse;

import com.moviebooking.entity.Booking;
import com.moviebooking.entity.BookingSeat;
import com.moviebooking.entity.Show;
import com.moviebooking.entity.ShowSeat;
import com.moviebooking.entity.User;

import com.moviebooking.enums.BookingStatus;
import com.moviebooking.enums.SeatStatus;
import com.moviebooking.enums.Role;

import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.exception.SeatAlreadyBookedException;

import com.moviebooking.repository.BookingRepository;
import com.moviebooking.repository.BookingSeatRepository;
import com.moviebooking.repository.ShowRepository;
import com.moviebooking.repository.ShowSeatRepository;
import com.moviebooking.repository.UserRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final ShowRepository showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final UserRepository userRepository;
    private final EntityManager entityManager;

    // 1. Create booking

    @Transactional
    public BookingResponse createBooking(
            BookingRequest request) {

        User user = getCurrentCustomer();

        Show show = showRepository
                .findById(request.getShowId())
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Show not found"
                    )
                );

        validateBookableShow(show);

        List<Long> seatIds = request.getSeatIds();

        // Validate selected seats

        if (seatIds == null || seatIds.isEmpty()) {

            throw new IllegalArgumentException(
                    "Select at least one seat"
            );
        }

        if (new HashSet<>(seatIds).size()
                != seatIds.size()) {

            throw new IllegalArgumentException(
                    "Duplicate seat selection"
            );
        }

        // Lock selected show seats

        List<ShowSeat> selectedSeats =
                showSeatRepository.findSeatsForBooking(
                    show.getId(),
                    seatIds
                );

        if (selectedSeats.size() != seatIds.size()) {

            throw new ResourceNotFoundException(
                    "One or more selected seats are invalid"
            );
        }

        // Recheck show timing after acquiring locks

        validateBookableShow(show);

        // Check availability

        for (ShowSeat showSeat : selectedSeats) {

            if (showSeat.getStatus()
                    != SeatStatus.AVAILABLE) {

                throw new SeatAlreadyBookedException(
                    "Seat " +
                    showSeat.getSeat().getSeatNumber() +
                    " is already booked"
                );
            }
        }

        // Calculate price on server

        BigDecimal totalAmount =
                show.getTicketPrice().multiply(
                    BigDecimal.valueOf(
                        selectedSeats.size()
                    )
                );

        // Create booking

        Booking booking = Booking.builder()
                .user(user)
                .show(show)
                .totalAmount(totalAmount)
                .status(BookingStatus.CONFIRMED)
                .build();

        Booking savedBooking =
                bookingRepository.save(booking);

        // Mark selected seats as booked

        selectedSeats.forEach(seat ->
                seat.setStatus(SeatStatus.BOOKED)
        );

        showSeatRepository.saveAll(selectedSeats);

        // Create booking seat records

        List<BookingSeat> bookingSeats =
                selectedSeats.stream()
                    .map(seat -> BookingSeat.builder()
                        .booking(savedBooking)
                        .showSeat(seat)
                        .price(show.getTicketPrice())
                        .build())
                    .toList();

        bookingSeatRepository.saveAll(bookingSeats);

        return mapToResponse(savedBooking);
    }

    // 2. Get current user's booking history

    public List<BookingResponse> getMyBookings() {

        User user = getCurrentCustomer();

        return bookingRepository
                .findByUserIdOrderByBookingTimeDesc(
                    user.getId()
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // 3. Get specific booking

    public BookingResponse getBookingById(
            Long bookingId) {

        User user = getCurrentCustomer();

        Booking booking = bookingRepository
                .findByIdAndUserId(
                    bookingId,
                    user.getId()
                )
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Booking not found"
                    )
                );

        return mapToResponse(booking);
    }

    // 4. Cancel booking

    @Transactional
    public BookingResponse cancelBooking(
            Long bookingId) {

        User user = getCurrentCustomer();

        // Lock booking to prevent concurrent cancellation

        Booking booking = entityManager.find(
                Booking.class,
                bookingId,
                LockModeType.PESSIMISTIC_WRITE
        );

        if (booking == null ||
                !booking.getUser().getId()
                    .equals(user.getId())) {

            throw new ResourceNotFoundException(
                    "Booking not found"
            );
        }

        if (booking.getStatus()
                == BookingStatus.CANCELLED) {

            return mapToResponse(booking);
        }

        if (!booking.getShow().getStartTime()
                .isAfter(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "Cannot cancel after show starts"
            );
        }

        List<BookingSeat> bookingSeats =
                bookingSeatRepository.findByBookingId(
                    booking.getId()
                );

        List<Long> showSeatIds = bookingSeats.stream()
                .map(seat ->
                    seat.getShowSeat().getId()
                )
                .toList();

        List<ShowSeat> showSeats =
                showSeatRepository.findSeatsForBooking(
                    booking.getShow().getId(),
                    showSeatIds
                );

        if (showSeats.size() != showSeatIds.size()) {

            throw new IllegalStateException(
                    "Booking seat data is inconsistent"
            );
        }

        if (!booking.getShow().getStartTime()
                .isAfter(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "Cannot cancel after show starts"
            );
        }

        // Release seats

        showSeats.forEach(seat ->
                seat.setStatus(SeatStatus.AVAILABLE)
        );

        showSeatRepository.saveAll(showSeats);

        // Preserve booking history

        booking.setStatus(BookingStatus.CANCELLED);

        Booking cancelledBooking =
                bookingRepository.save(booking);

        return mapToResponse(cancelledBooking);
    }

    // 5. Retrieve all bookings for admin

    public List<BookingResponse> getAllBookings() {

        User user = getCurrentUser();

        if (user.getRole() != Role.ADMIN) {

            throw new AccessDeniedException(
                    "Admin access required"
            );
        }

        return bookingRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Validate show

    private void validateBookableShow(Show show) {

        if (!show.getStartTime()
                .isAfter(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "Show has already started"
            );
        }

        if (!show.getMovie().isActive()) {

            throw new IllegalArgumentException(
                    "Movie is unavailable"
            );
        }
    }

    // Retrieve authenticated user

    private User getCurrentUser() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "User not found"
                    )
                );
    }

    private User getCurrentCustomer() {

        User user = getCurrentUser();

        if (user.getRole() != Role.CUSTOMER) {

            throw new AccessDeniedException(
                    "Customer access required"
            );
        }

        return user;
    }

    // Entity to DTO mapping

    private BookingResponse mapToResponse(
            Booking booking) {

        List<String> seatNumbers =
                bookingSeatRepository
                    .findByBookingId(booking.getId())
                    .stream()
                    .map(seat ->
                        seat.getShowSeat()
                            .getSeat()
                            .getSeatNumber()
                    )
                    .toList();

        Show show = booking.getShow();

        return BookingResponse.builder()
                .id(booking.getId())
                .userId(booking.getUser().getId())
                .showId(show.getId())
                .movieTitle(show.getMovie().getTitle())
                .theatreName(
                    show.getScreen().getTheatre().getName()
                )
                .screenName(show.getScreen().getName())
                .showTime(show.getStartTime())
                .seatNumbers(seatNumbers)
                .totalAmount(booking.getTotalAmount())
                .status(booking.getStatus())
                .bookingTime(booking.getBookingTime())
                .build();
    }
}
