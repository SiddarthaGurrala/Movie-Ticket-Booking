package com.moviebooking.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ShowRequest {

    @NotNull(message = "Movie ID is required")
    @Positive
    private Long movieId;

    @NotNull(message = "Screen ID is required")
    @Positive
    private Long screenId;

    @NotNull(message = "Start time is required")
    @Future(message = "Show must start in the future")
    private LocalDateTime startTime;

    @NotNull(message = "End time is required")
    @Future
    private LocalDateTime endTime;

    @NotNull(message = "Ticket price is required")
    @DecimalMin(value = "0.01")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal ticketPrice;
}
