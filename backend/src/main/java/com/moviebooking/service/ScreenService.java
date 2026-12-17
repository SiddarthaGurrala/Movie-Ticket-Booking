package com.moviebooking.service;

import com.moviebooking.dto.request.ScreenRequest;
import com.moviebooking.dto.response.ScreenResponse;
import com.moviebooking.entity.Screen;
import com.moviebooking.entity.Theatre;
import com.moviebooking.exception.ResourceNotFoundException;
import com.moviebooking.exception.DuplicateResourceException;
import com.moviebooking.repository.ScreenRepository;
import com.moviebooking.repository.TheatreRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ScreenService {

    private final ScreenRepository screenRepository;
    private final TheatreRepository theatreRepository;

    @Transactional
    public ScreenResponse createScreen(
            ScreenRequest request) {

        Theatre theatre = theatreRepository
                .findById(request.getTheatreId())
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Theatre not found"
                    )
                );

        if (screenRepository.existsByTheatreIdAndName(
                theatre.getId(),
                request.getName())) {

            throw new DuplicateResourceException(
                    "Screen already exists in this theatre"
            );
        }

        Screen screen = Screen.builder()
                .name(request.getName())
                .theatre(theatre)
                .build();

        return mapToResponse(
                screenRepository.save(screen)
        );
    }

    public List<ScreenResponse> getAllScreens() {

        return screenRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ScreenResponse getScreenById(Long id) {

        Screen screen = screenRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Screen not found"
                    )
                );

        return mapToResponse(screen);
    }

    public List<ScreenResponse> getScreensByTheatre(
            Long theatreId) {

        return screenRepository
                .findByTheatreId(theatreId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private ScreenResponse mapToResponse(Screen screen) {

        return ScreenResponse.builder()
                .id(screen.getId())
                .name(screen.getName())
                .theatreId(screen.getTheatre().getId())
                .theatreName(screen.getTheatre().getName())
                .build();
    }
}
