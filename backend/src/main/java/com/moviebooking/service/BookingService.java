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
import lombok.extern.slf4j.Slf4j;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;

@Slf4j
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

        log.trace("Entering createBooking method");

        log.info("Booking requested for show ID: {}",
                request.getShowId());

        User user = getCurrentCustomer();

        Show show = showRepository
                .findById(request.getShowId())
                .orElseThrow(() -> {

                    log.warn("Show not found. Show ID: {}",
                            request.getShowId());

                    return new ResourceNotFoundException(
                            "Show not found"
                    );
                });

        validateBookableShow(show);

        List<Long> seatIds = request.getSeatIds();

        // Validate selected seats

        if (seatIds == null || seatIds.isEmpty()) {

            log.warn("Booking rejected: No seats selected");

            throw new IllegalArgumentException(
                    "Select at least one seat"
            );
        }

        if (new HashSet<>(seatIds).size()
                != seatIds.size()) {

            log.warn("Booking rejected: Duplicate seat selection");

            throw new IllegalArgumentException(
                    "Duplicate seat selection"
            );
        }

        // Lock selected show seats

        log.debug("Acquiring locks for {} selected seats",
                seatIds.size());

        List<ShowSeat> selectedSeats =
                showSeatRepository.findSeatsForBooking(
                        show.getId(),
                        seatIds
                );

        if (selectedSeats.size() != seatIds.size()) {

            log.warn("Booking rejected: Invalid seat selection");

            throw new ResourceNotFoundException(
                    "One or more selected seats are invalid"
            );
        }

        // Recheck show timing after acquiring locks

        validateBookableShow(show);

        // Check availability

        log.debug("Checking selected seat availability");

        for (ShowSeat showSeat : selectedSeats) {

            if (showSeat.getStatus()
                    != SeatStatus.AVAILABLE) {

                log.warn("Booking rejected: Seat {} is unavailable",
                        showSeat.getSeat().getSeatNumber());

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

        log.debug("Calculated booking amount: {}",
                totalAmount);

        // Create booking

        log.debug("Creating booking record");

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

        log.debug("Updated {} seats to BOOKED status",
                selectedSeats.size());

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

        log.info("Booking records saved. Booking ID: {}, Show ID: {}, Seats: {}",
                savedBooking.getId(),
                show.getId(),
                selectedSeats.size());

        BookingResponse response = mapToResponse(savedBooking);

        log.trace("Exiting createBooking method");

        return response;
    }

    // 2. Get current user's booking history

    public List<BookingResponse> getMyBookings() {

        log.trace("Entering getMyBookings method");

        User user = getCurrentCustomer();

        log.debug("Retrieving customer booking history");

        List<BookingResponse> bookings = bookingRepository
                .findByUserIdOrderByBookingTimeDesc(
                        user.getId()
                )
                .stream()
                .map(this::mapToResponse)
                .toList();

        log.debug("Retrieved {} bookings",
                bookings.size());

        log.trace("Exiting getMyBookings method");

        return bookings;
    }

    // 3. Get specific booking

    public BookingResponse getBookingById(
            Long bookingId) {

        log.trace("Entering getBookingById method");

        log.debug("Retrieving booking ID: {}",
                bookingId);

        User user = getCurrentCustomer();

        Booking booking = bookingRepository
                .findByIdAndUserId(
                        bookingId,
                        user.getId()
                )
                .orElseThrow(() -> {

                    log.warn("Requested booking unavailable. Booking ID: {}",
                            bookingId);

                    return new ResourceNotFoundException(
                            "Booking not found"
                    );
                });

        BookingResponse response = mapToResponse(booking);

        log.trace("Exiting getBookingById method");

        return response;
    }

    // 4. Cancel booking

    @Transactional
    public BookingResponse cancelBooking(
            Long bookingId) {

        log.trace("Entering cancelBooking method");

        log.info("Cancellation requested for booking ID: {}",
                bookingId);

        User user = getCurrentCustomer();

        // Lock booking to prevent concurrent cancellation

        log.debug("Acquiring booking lock. Booking ID: {}",
                bookingId);

        Booking booking = entityManager.find(
                Booking.class,
                bookingId,
                LockModeType.PESSIMISTIC_WRITE
        );

        if (booking == null ||
                !booking.getUser().getId()
                        .equals(user.getId())) {

            log.warn("Cancellation rejected: Booking unavailable");

            throw new ResourceNotFoundException(
                    "Booking not found"
            );
        }

        if (booking.getStatus()
                == BookingStatus.CANCELLED) {

            log.debug("Booking already cancelled. Booking ID: {}",
                    bookingId);

            return mapToResponse(booking);
        }

        if (!booking.getShow().getStartTime()
                .isAfter(LocalDateTime.now())) {

            log.warn("Cancellation rejected: Show has already started");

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

        log.debug("Acquiring locks for {} booked seats",
                showSeatIds.size());

        List<ShowSeat> showSeats =
                showSeatRepository.findSeatsForBooking(
                        booking.getShow().getId(),
                        showSeatIds
                );

        if (showSeats.size() != showSeatIds.size()) {

            log.error("Booking seat data is inconsistent. Booking ID: {}",
                    bookingId);

            throw new IllegalStateException(
                    "Booking seat data is inconsistent"
            );
        }

        if (!booking.getShow().getStartTime()
                .isAfter(LocalDateTime.now())) {

            log.warn("Cancellation rejected: Show started while acquiring locks");

            throw new IllegalArgumentException(
                    "Cannot cancel after show starts"
            );
        }

        // Release seats

        showSeats.forEach(seat ->
                seat.setStatus(SeatStatus.AVAILABLE)
        );

        showSeatRepository.saveAll(showSeats);

        log.debug("Released {} booked seats",
                showSeats.size());

        // Preserve booking history

        booking.setStatus(BookingStatus.CANCELLED);

        Booking cancelledBooking =
                bookingRepository.save(booking);

        log.info("Booking cancellation saved. Booking ID: {}",
                cancelledBooking.getId());

        BookingResponse response = mapToResponse(cancelledBooking);

        log.trace("Exiting cancelBooking method");

        return response;
    }

    // 5. Retrieve all bookings for admin

    public List<BookingResponse> getAllBookings() {

        log.trace("Entering getAllBookings method");

        User user = getCurrentUser();

        if (user.getRole() != Role.ADMIN) {

            log.warn("Access denied: Admin role required");

            throw new AccessDeniedException(
                    "Admin access required"
            );
        }

        log.debug("Retrieving all bookings for admin");

        List<BookingResponse> bookings =
                bookingRepository.findAll()
                        .stream()
                        .map(this::mapToResponse)
                        .toList();

        log.debug("Admin retrieved {} bookings",
                bookings.size());

        log.trace("Exiting getAllBookings method");

        return bookings;
    }

    // Validate show

    private void validateBookableShow(Show show) {

        log.trace("Validating show availability. Show ID: {}",
                show.getId());

        if (!show.getStartTime()
                .isAfter(LocalDateTime.now())) {

            log.warn("Booking rejected: Show has already started. Show ID: {}",
                    show.getId());

            throw new IllegalArgumentException(
                    "Show has already started"
            );
        }

        if (!show.getMovie().isActive()) {

            log.warn("Booking rejected: Movie is unavailable");

            throw new IllegalArgumentException(
                    "Movie is unavailable"
            );
        }
    }

    // Retrieve authenticated user

    private User getCurrentUser() {

        log.trace("Retrieving authenticated user");

        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> {

                    log.warn("Authenticated user record not found");

                    return new ResourceNotFoundException(
                            "User not found"
                    );
                });
    }

    private User getCurrentCustomer() {

        log.trace("Validating customer role");

        User user = getCurrentUser();

        if (user.getRole() != Role.CUSTOMER) {

            log.warn("Access denied: Customer role required");

            throw new AccessDeniedException(
                    "Customer access required"
            );
        }

        return user;
    }

    // Entity to DTO mapping

    private BookingResponse mapToResponse(
            Booking booking) {

        log.trace("Mapping booking entity to response DTO");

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