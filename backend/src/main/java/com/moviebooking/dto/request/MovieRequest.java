package com.moviebooking.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MovieRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 255)
    private String title;

    @Size(max = 2000)
    private String description;

    @NotBlank(message = "Genre is required")
    @Size(max = 255)
    private String genre;

    @NotBlank(message = "Language is required")
    @Size(max = 255)
    private String language;

    @NotNull(message = "Duration is required")
    @Positive(message = "Duration must be positive")
    private Integer durationMinutes;

    private LocalDate releaseDate;

    @Size(max = 1000)
    private String posterUrl;
}
