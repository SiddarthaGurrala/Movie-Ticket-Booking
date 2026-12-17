package com.moviebooking.dto.response;

import com.moviebooking.enums.SeatStatus;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatResponse {

    private Long id;
    private Long seatId;
    private String seatNumber;
    private Long showId;
    private SeatStatus status;
}
