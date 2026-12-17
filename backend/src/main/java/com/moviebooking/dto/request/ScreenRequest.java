package com.moviebooking.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ScreenRequest {

    @NotBlank(message = "Screen name is required")
    @Size(max = 255)
    private String name;

    @NotNull(message = "Theatre ID is required")
    @Positive
    private Long theatreId;
}
