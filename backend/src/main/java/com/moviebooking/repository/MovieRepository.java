package com.moviebooking.repository;

import com.moviebooking.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MovieRepository
        extends JpaRepository<Movie, Long> {

    List<Movie> findByActiveTrue();

    List<Movie> findByTitleContainingIgnoreCaseAndActiveTrue(
            String title);

    List<Movie> findByGenreIgnoreCaseAndActiveTrue(
            String genre);

    List<Movie> findByLanguageIgnoreCaseAndActiveTrue(
            String language);

    boolean existsByPosterUrl(String posterUrl);
}
