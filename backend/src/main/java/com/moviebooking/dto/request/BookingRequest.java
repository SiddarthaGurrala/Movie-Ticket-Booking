package com.moviebooking.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequest {

    @NotNull(message = "Show ID is required")
    @Positive
    private Long showId;

    @NotEmpty(message = "Select at least one seat")
    private List<@NotNull @Positive Long> seatIds;
}
