package com.moviebooking;

import com.jayway.jsonpath.JsonPath;
import com.moviebooking.entity.Movie;
import com.moviebooking.repository.MovieRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "movie-booking.uploads.movies-directory=target/test-movie-posters")
@AutoConfigureMockMvc
class MoviePosterUploadIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private MovieRepository movieRepository;

    @Test
    @WithMockUser(roles = "ADMIN")
    void createsAndUpdatesMoviePostersAndServesThemPublicly() throws Exception {
        byte[] firstImage = pngImage(0xFFFF0000);
        MvcResult created = mockMvc.perform(multipart("/api/movies")
                        .file(moviePart("Uploaded Poster Movie"))
                        .file(posterPart("first.png", firstImage)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.posterUrl").value(
                        org.hamcrest.Matchers.startsWith("/uploads/movies/")))
                .andReturn();

        String createBody = created.getResponse().getContentAsString();
        long movieId = ((Number) JsonPath.read(createBody, "$.id")).longValue();
        String firstPosterPath = JsonPath.read(createBody, "$.posterUrl");
        Movie storedMovie = movieRepository.findById(movieId).orElseThrow();
        assertThat(storedMovie.getPosterUrl()).isEqualTo(firstPosterPath);
        mockMvc.perform(get(firstPosterPath))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.IMAGE_PNG))
                .andExpect(content().bytes(firstImage));

        byte[] replacement = pngImage(0xFF0000FF);
        MockMultipartHttpServletRequestBuilder update = multipart("/api/movies/{id}", movieId)
                .file(moviePart("Uploaded Poster Movie"))
                .file(posterPart("replacement.png", replacement))
                .with(request -> {
                    request.setMethod("PUT");
                    return request;
                });
        MvcResult updated = mockMvc.perform(update)
                .andExpect(status().isOk())
                .andReturn();
        String replacementPath = JsonPath.read(
                updated.getResponse().getContentAsString(),
                "$.posterUrl"
        );
        assertThat(replacementPath).isNotEqualTo(firstPosterPath);
        assertThat(movieRepository.findById(movieId).orElseThrow().getPosterUrl())
                .isEqualTo(replacementPath);
        mockMvc.perform(get(firstPosterPath)).andExpect(status().isNotFound());
        mockMvc.perform(get(replacementPath))
                .andExpect(status().isOk())
                .andExpect(content().bytes(replacement));

        byte[] webp = webpImage();
        MvcResult webpCreated = mockMvc.perform(multipart("/api/movies")
                        .file(moviePart("Webp Poster Movie"))
                        .file(posterPart("poster.webp", webp)))
                .andExpect(status().isCreated())
                .andReturn();
        String webpPath = JsonPath.read(
                webpCreated.getResponse().getContentAsString(),
                "$.posterUrl"
        );
        assertThat(webpPath).endsWith(".webp");
        mockMvc.perform(get(webpPath))
                .andExpect(status().isOk())
                .andExpect(content().bytes(webp));
    }

    @Test
    void rejectsUnauthenticatedAndCustomerPosterUploads() throws Exception {
        mockMvc.perform(multipart("/api/movies")
                        .file(moviePart("Unauthorized Poster Movie"))
                        .file(posterPart("poster.png", pngImage(0xFFFFFFFF))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void deniesCustomerPosterUploads() throws Exception {
        mockMvc.perform(multipart("/api/movies")
                        .file(moviePart("Customer Poster Movie"))
                        .file(posterPart("poster.png", pngImage(0xFFFFFFFF))))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void rejectsInvalidImageContentAndFilesOverFiveMegabytes() throws Exception {
        long initialCount = movieRepository.count();
        mockMvc.perform(multipart("/api/movies")
                        .file(moviePart("Invalid Poster Movie"))
                        .file(posterPart(
                                "not-an-image.jpg",
                                "not an image".getBytes(StandardCharsets.UTF_8)
                        )))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(
                        org.hamcrest.Matchers.containsString("image")
                ));

        byte[] oversized = new byte[5 * 1024 * 1024 + 1];
        mockMvc.perform(multipart("/api/movies")
                        .file(moviePart("Oversized Poster Movie"))
                        .file(posterPart("oversized.png", oversized)))
                .andExpect(status().isBadRequest());
        assertThat(movieRepository.count()).isEqualTo(initialCount);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void retainsJsonMovieCreationWithExternalPosterUrl() throws Exception {
        mockMvc.perform(post("/api/movies")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "External Poster Movie",
                                  "description": "A movie that keeps its external poster URL.",
                                  "genre": "Drama",
                                  "language": "English",
                                  "durationMinutes": 105,
                                  "posterUrl": "https://example.com/poster.jpg"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.posterUrl").value(
                        "https://example.com/poster.jpg"
                ));
    }

    private static MockMultipartFile moviePart(String title) {
        String movie = """
                {
                  "title": "%s",
                  "description": "A movie created by the poster upload integration test.",
                  "genre": "Drama",
                  "language": "English",
                  "durationMinutes": 105
                }
                """.formatted(title);
        return new MockMultipartFile(
                "movie",
                "movie.json",
                MediaType.APPLICATION_JSON_VALUE,
                movie.getBytes(StandardCharsets.UTF_8)
        );
    }

    private static MockMultipartFile posterPart(String filename, byte[] content) {
        return new MockMultipartFile(
                "poster",
                filename,
                MediaType.APPLICATION_OCTET_STREAM_VALUE,
                content
        );
    }

    private static byte[] pngImage(int color) throws Exception {
        BufferedImage image = new BufferedImage(2, 2, BufferedImage.TYPE_INT_RGB);
        for (int x = 0; x < image.getWidth(); x++) {
            for (int y = 0; y < image.getHeight(); y++) {
                image.setRGB(x, y, color);
            }
        }
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        ImageIO.write(image, "png", output);
        image.flush();
        return output.toByteArray();
    }

    private static byte[] webpImage() throws Exception {
        BufferedImage image = new BufferedImage(2, 2, BufferedImage.TYPE_INT_RGB);
        image.setRGB(0, 0, 0xFF00FF00);
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        if (!ImageIO.write(image, "webp", output)) {
            throw new IllegalStateException("No WEBP image writer is available.");
        }
        image.flush();
        return output.toByteArray();
    }
}
