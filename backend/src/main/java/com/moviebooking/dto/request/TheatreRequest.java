package com.moviebooking.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TheatreRequest {

    @NotBlank(message = "Theatre name is required")
    @Size(max = 255)
    private String name;

    @NotBlank(message = "City is required")
    @Size(max = 255)
    private String city;

    @NotBlank(message = "Address is required")
    @Size(max = 500)
    private String address;
}
