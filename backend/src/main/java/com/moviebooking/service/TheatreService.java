package com.moviebooking.service;

import com.moviebooking.dto.request.TheatreRequest;
import com.moviebooking.dto.response.TheatreResponse;
import com.moviebooking.entity.Theatre;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.repository.TheatreRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TheatreService {

    private final TheatreRepository theatreRepository;

    @Transactional
    public TheatreResponse createTheatre(
            TheatreRequest request) {

        Theatre theatre = Theatre.builder()
                .name(request.getName())
                .city(request.getCity())
                .address(request.getAddress())
                .build();

        return mapToResponse(
                theatreRepository.save(theatre)
        );
    }

    public List<TheatreResponse> getAllTheatres() {

        return theatreRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public TheatreResponse getTheatreById(Long id) {

        return mapToResponse(findTheatre(id));
    }

    public List<TheatreResponse> getTheatresByCity(
            String city) {

        return theatreRepository
                .findByCityIgnoreCase(city)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public TheatreResponse updateTheatre(
            Long id, TheatreRequest request) {

        Theatre theatre = findTheatre(id);

        theatre.setName(request.getName());
        theatre.setCity(request.getCity());
        theatre.setAddress(request.getAddress());

        return mapToResponse(
                theatreRepository.save(theatre)
        );
    }

    private Theatre findTheatre(Long id) {

        return theatreRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Theatre not found with ID: " + id
                    )
                );
    }

    private TheatreResponse mapToResponse(
            Theatre theatre) {

        return TheatreResponse.builder()
                .id(theatre.getId())
                .name(theatre.getName())
                .city(theatre.getCity())
                .address(theatre.getAddress())
                .build();
    }
}
