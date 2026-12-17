package com.moviebooking.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScreenResponse {

    private Long id;
    private String name;
    private Long theatreId;
    private String theatreName;
}
