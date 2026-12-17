package com.moviebooking.service;

import com.moviebooking.exception.InvalidImageException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

@Slf4j
@Service
public class MoviePosterStorageService {

    public static final long MAX_FILE_SIZE = 5L * 1024 * 1024;
    private static final long MAX_PIXEL_COUNT = 20_000_000L;
    private static final int MAX_DIMENSION = 10_000;
    private static final String PUBLIC_PATH = "/uploads/movies/";
    private static final Pattern OWNED_POSTER_PATH = Pattern.compile(
            "^/uploads/movies/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(?:jpg|png|webp)$"
    );

    private final Path uploadDirectory;

    public MoviePosterStorageService(
            @Value("${movie-booking.uploads.movies-directory:uploads/movies}")
            String uploadDirectory) {
        this.uploadDirectory = Path.of(uploadDirectory)
                .toAbsolutePath()
                .normalize();
    }

    @PostConstruct
    void createUploadDirectory() {
        try {
            Files.createDirectories(uploadDirectory);
        } catch (IOException exception) {
            throw new UncheckedIOException(
                    "Could not create the movie poster upload directory",
                    exception
            );
        }
    }

    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidImageException("Choose a non-empty image file.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new InvalidImageException("Image files must be 5 MB or smaller.");
        }

        try {
            byte[] content = file.getBytes();
            String extension = validateAndGetExtension(content);
            String filename = UUID.randomUUID() + extension;
            Path target = resolveOwnedFile(filename);
            Files.write(
                    target,
                    content,
                    StandardOpenOption.CREATE_NEW,
                    StandardOpenOption.WRITE
            );
            return PUBLIC_PATH + filename;
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not store the movie poster.", exception);
        }
    }

    public String resourceLocation() {
        return uploadDirectory.toUri().toString();
    }

    public boolean isOwnedPosterPath(String posterUrl) {
        return posterUrl != null && OWNED_POSTER_PATH.matcher(posterUrl).matches();
    }

    public void deleteOwnedPoster(String posterUrl) {
        if (!isOwnedPosterPath(posterUrl)) {
            return;
        }
        String filename = posterUrl.substring(PUBLIC_PATH.length());
        try {
            Files.deleteIfExists(resolveOwnedFile(filename));
        } catch (IOException exception) {
            log.error("Could not remove unreferenced movie poster {}", posterUrl, exception);
        }
    }

    private String validateAndGetExtension(byte[] content) throws IOException {
        try (ImageInputStream input = ImageIO.createImageInputStream(
                new ByteArrayInputStream(content))) {
            if (input == null) {
                throw new InvalidImageException("The selected file is not a supported image.");
            }

            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw new InvalidImageException(
                        "Only valid JPEG, PNG, and WEBP images are supported."
                );
            }

            ImageReader reader = readers.next();
            try {
                reader.setInput(input, true, true);
                String format = reader.getFormatName().toLowerCase(Locale.ROOT);
                String extension = switch (format) {
                    case "jpeg", "jpg" -> ".jpg";
                    case "png" -> ".png";
                    case "webp" -> ".webp";
                    default -> throw new InvalidImageException(
                            "Only JPEG, PNG, and WEBP images are supported."
                    );
                };

                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width <= 0 || height <= 0
                        || width > MAX_DIMENSION
                        || height > MAX_DIMENSION
                        || (long) width * height > MAX_PIXEL_COUNT) {
                    throw new InvalidImageException(
                            "Image dimensions are too large to upload safely."
                    );
                }

                BufferedImage decoded = reader.read(0);
                if (decoded == null) {
                    throw new InvalidImageException("The selected file is not a valid image.");
                }
                decoded.flush();
                return extension;
            } finally {
                reader.dispose();
            }
        } catch (InvalidImageException exception) {
            throw exception;
        } catch (IOException | RuntimeException exception) {
            throw new InvalidImageException(
                    "The selected file is not a valid JPEG, PNG, or WEBP image.",
                    exception
            );
        }
    }

    private Path resolveOwnedFile(String filename) {
        Path target = uploadDirectory.resolve(filename).normalize();
        if (!target.getParent().equals(uploadDirectory)
                || !target.startsWith(uploadDirectory)) {
            throw new InvalidImageException("Invalid poster file path.");
        }
        return target;
    }
}
