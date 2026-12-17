package com.moviebooking.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SeatRequest {

    @NotBlank(message = "Seat number is required")
    @Size(max = 255)
    private String seatNumber;

    @NotNull(message = "Screen ID is required")
    @Positive
    private Long screenId;
}
