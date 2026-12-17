package com.moviebooking.controller;

import com.moviebooking.dto.request.MovieRequest;
import com.moviebooking.dto.response.MovieResponse;
import com.moviebooking.service.MovieService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/movies")
@RequiredArgsConstructor
public class MovieController {

    private final MovieService movieService;

    // Admin: Create movie
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<MovieResponse> createMovie(
            @Valid @RequestBody MovieRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(movieService.createMovie(request));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MovieResponse> createMovieWithPoster(
            @Valid @RequestPart("movie") MovieRequest request,
            @RequestPart("poster") MultipartFile poster) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(movieService.createMovie(request, poster));
    }

    // Get all active movies
    @GetMapping
    public ResponseEntity<List<MovieResponse>> getAllMovies() {
        return ResponseEntity.ok(
                movieService.getAllMovies()
        );
    }

    // Get movie by ID
    @GetMapping("/{id}")
    public ResponseEntity<MovieResponse> getMovieById(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                movieService.getMovieById(id)
        );
    }

    // Search movies by title
    @GetMapping("/search")
    public ResponseEntity<List<MovieResponse>> searchMovies(
            @RequestParam("title") String title) {

        return ResponseEntity.ok(
                movieService.searchMovies(title)
        );
    }

    // Filter by genre
    @GetMapping("/genre")
    public ResponseEntity<List<MovieResponse>> getByGenre(
            @RequestParam("genre") String genre) {

        return ResponseEntity.ok(
                movieService.getMoviesByGenre(genre)
        );
    }

    // Filter by language
    @GetMapping("/language")
    public ResponseEntity<List<MovieResponse>> getByLanguage(
            @RequestParam("language") String language) {

        return ResponseEntity.ok(
                movieService.getMoviesByLanguage(language)
        );
    }

    // Admin: Update movie
    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<MovieResponse> updateMovie(
            @PathVariable("id") Long id,
            @Valid @RequestBody MovieRequest request) {

        return ResponseEntity.ok(
                movieService.updateMovie(id, request)
        );
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MovieResponse> updateMovieWithPoster(
            @PathVariable("id") Long id,
            @Valid @RequestPart("movie") MovieRequest request,
            @RequestPart("poster") MultipartFile poster) {

        return ResponseEntity.ok(
                movieService.updateMovie(id, request, poster)
        );
    }

    // Admin: Soft delete movie
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMovie(
            @PathVariable("id") Long id) {

        movieService.deleteMovie(id);
        return ResponseEntity.noContent().build();
    }
}
