package com.moviebooking.repository;

import com.moviebooking.entity.Booking;
import com.moviebooking.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BookingRepository
        extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdOrderByBookingTimeDesc(
            Long userId);

    List<Booking> findByShowId(Long showId);

    List<Booking> findByStatus(BookingStatus status);

    Optional<Booking> findByIdAndUserId(
            Long bookingId, Long userId);
}
