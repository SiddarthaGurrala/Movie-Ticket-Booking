package com.moviebooking;

import com.jayway.jsonpath.JsonPath;
import com.moviebooking.entity.BookingSeat;
import com.moviebooking.entity.Movie;
import com.moviebooking.entity.User;
import com.moviebooking.enums.BookingStatus;
import com.moviebooking.enums.Role;
import com.moviebooking.enums.SeatStatus;
import com.moviebooking.repository.BookingRepository;
import com.moviebooking.repository.BookingSeatRepository;
import com.moviebooking.repository.MovieRepository;
import com.moviebooking.repository.ShowSeatRepository;
import com.moviebooking.repository.UserRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class MovieBookingApiIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ShowSeatRepository showSeatRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingSeatRepository bookingSeatRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${jwt.secret}")
    private String jwtSecret;

    private static String customerToken;
    private static String secondCustomerToken;
    private static String adminToken;
    private static Long movieId;
    private static Long softDeleteMovieId;
    private static Long theatreId;
    private static Long screenId;
    private static Long showId;
    private static Long secondShowId;
    private static List<Long> showSeatIds = new ArrayList<>();
    private static Long bookingId;

    @Test
    @Order(1)
    void signupValidationAndCustomerRegistration() throws Exception {
        String registerJson = """
                {
                  "name": "Test Customer",
                  "email": "cust1@test.com",
                  "password": "Password@123"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("cust1@test.com"))
                .andExpect(jsonPath("$.role").value("CUSTOMER"))
                .andExpect(jsonPath("$.password").doesNotExist());

        User saved = userRepository.findByEmail("cust1@test.com").orElseThrow();
        assertThat(saved.getRole()).isEqualTo(Role.CUSTOMER);
        assertThat(saved.getPassword()).startsWith("$2");
        assertThat(passwordEncoder.matches("Password@123", saved.getPassword())).isTrue();

        // Duplicate email -> 409
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isConflict());

        // Invalid email -> 400
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Bad","email":"not-an-email","password":"Password@123"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.email").exists());

        // Empty fields -> 400
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"","email":"","password":""}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.name").exists());

        // Short password -> 400
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Short","email":"short@test.com","password":"123"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.password").exists());

        // Password > 72 bytes -> 400
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Long","email":"long@test.com","password":"%s"}
                                """.formatted("A".repeat(73))))
                .andExpect(status().isBadRequest());
    }

    @Test
    @Order(2)
    void loginAndJwtSecurityChecks() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"cust1@test.com","password":"Password@123"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
                .andReturn();

        customerToken = JsonPath.read(loginResult.getResponse().getContentAsString(), "$.token");

        // Wrong password -> 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"cust1@test.com","password":"WrongPassword@1"}
                                """))
                .andExpect(status().isUnauthorized());

        // Unregistered email -> 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"nobody@test.com","password":"Password@123"}
                                """))
                .andExpect(status().isUnauthorized());

        // Protected endpoint without token -> 401
        mockMvc.perform(get("/api/users/me"))
                .andExpect(status().isUnauthorized());

        // Invalid token -> 401
        mockMvc.perform(get("/api/users/me")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());

        // Tampered token -> 401
        String tampered = customerToken.substring(0, customerToken.length() - 2) + "XX";
        mockMvc.perform(get("/api/users/me")
                        .header("Authorization", "Bearer " + tampered))
                .andExpect(status().isUnauthorized());

        // Expired token -> 401
        String expired = Jwts.builder()
                .subject("cust1@test.com")
                .issuedAt(new Date(System.currentTimeMillis() - 120_000))
                .expiration(new Date(System.currentTimeMillis() - 60_000))
                .signWith(Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret)), Jwts.SIG.HS256)
                .compact();
        mockMvc.perform(get("/api/users/me")
                        .header("Authorization", "Bearer " + expired))
                .andExpect(status().isUnauthorized());

        // Customer accessing own profile -> 200
        mockMvc.perform(get("/api/users/me")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("cust1@test.com"));

        // Customer accessing admin endpoint -> 403
        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // Provision test admin directly in test DB and login
        userRepository.save(User.builder()
                .name("Test Admin")
                .email("admin@test.com")
                .password(passwordEncoder.encode("AdminPass@123"))
                .role(Role.ADMIN)
                .build());

        MvcResult adminLogin = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@test.com","password":"AdminPass@123"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("ADMIN"))
                .andReturn();
        adminToken = JsonPath.read(adminLogin.getResponse().getContentAsString(), "$.token");

        mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        Long custId = userRepository.findByEmail("cust1@test.com").orElseThrow().getId();
        mockMvc.perform(get("/api/admin/users/" + custId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("cust1@test.com"));

        mockMvc.perform(get("/api/admin/users/99999")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound());
    }

    @Test
    @Order(3)
    void movieTheatreScreenSeatShowLifecycle() throws Exception {
        // Customer cannot create movie -> 403
        mockMvc.perform(post("/api/movies")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"RRR","description":"Epic","genre":"Action","language":"Telugu","durationMinutes":180,"releaseDate":"2022-03-25"}
                                """))
                .andExpect(status().isForbidden());

        // Admin creates movie -> 201
        MvcResult movieRes = mockMvc.perform(post("/api/movies")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"RRR","description":"Epic","genre":"Action","language":"Telugu","durationMinutes":180,"releaseDate":"2022-03-25","posterUrl":"https://example.com/rrr.jpg"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        movieId = ((Number) JsonPath.read(movieRes.getResponse().getContentAsString(), "$.id")).longValue();

        // Public movie endpoints -> 200
        mockMvc.perform(get("/api/movies")).andExpect(status().isOk());
        mockMvc.perform(get("/api/movies/" + movieId)).andExpect(status().isOk());
        mockMvc.perform(get("/api/movies/search").param("title", "rrr")).andExpect(status().isOk());
        mockMvc.perform(get("/api/movies/genre").param("genre", "action")).andExpect(status().isOk());
        mockMvc.perform(get("/api/movies/language").param("language", "telugu")).andExpect(status().isOk());
        mockMvc.perform(get("/api/movies/99999")).andExpect(status().isNotFound());

        // Update movie -> 200
        mockMvc.perform(put("/api/movies/" + movieId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"RRR Extended","description":"Epic","genre":"Action","language":"Telugu","durationMinutes":185,"releaseDate":"2022-03-25"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("RRR Extended"));

        // Soft delete separate test movie -> 204 then 404
        MvcResult tempMovie = mockMvc.perform(post("/api/movies")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"TempMovie","description":"Temp","genre":"Drama","language":"Hindi","durationMinutes":120}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        softDeleteMovieId = ((Number) JsonPath.read(tempMovie.getResponse().getContentAsString(), "$.id")).longValue();

        mockMvc.perform(delete("/api/movies/" + softDeleteMovieId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/movies/" + softDeleteMovieId)).andExpect(status().isNotFound());
        Movie softDeleted = movieRepository.findById(softDeleteMovieId).orElseThrow();
        assertThat(softDeleted.isActive()).isFalse();

        // Theatre CRUD
        MvcResult theatreRes = mockMvc.perform(post("/api/theatres")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"PVR","city":"Hyderabad","address":"Banjara Hills"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        theatreId = ((Number) JsonPath.read(theatreRes.getResponse().getContentAsString(), "$.id")).longValue();

        mockMvc.perform(get("/api/theatres")).andExpect(status().isOk());
        mockMvc.perform(get("/api/theatres/" + theatreId)).andExpect(status().isOk());
        mockMvc.perform(get("/api/theatres/city").param("city", "hyderabad")).andExpect(status().isOk());
        mockMvc.perform(get("/api/theatres/99999")).andExpect(status().isNotFound());
        mockMvc.perform(put("/api/theatres/" + theatreId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"PVR IMAX","city":"Hyderabad","address":"Banjara Hills"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("PVR IMAX"));

        // Screen CRUD + duplicate & invalid theatre
        MvcResult screenRes = mockMvc.perform(post("/api/screens")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Screen 1","theatreId":%d}
                                """.formatted(theatreId)))
                .andExpect(status().isCreated())
                .andReturn();
        screenId = ((Number) JsonPath.read(screenRes.getResponse().getContentAsString(), "$.id")).longValue();

        mockMvc.perform(post("/api/screens")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Screen 1","theatreId":%d}
                                """.formatted(theatreId)))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/screens")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Screen X","theatreId":99999}
                                """))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/screens").header("Authorization", "Bearer " + adminToken)).andExpect(status().isOk());
        mockMvc.perform(get("/api/screens/" + screenId).header("Authorization", "Bearer " + adminToken)).andExpect(status().isOk());
        mockMvc.perform(get("/api/screens/theatre/" + theatreId).header("Authorization", "Bearer " + adminToken)).andExpect(status().isOk());

        // Seats
        for (String seatNum : List.of("A1", "A2", "A3")) {
            mockMvc.perform(post("/api/seats")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {"seatNumber":"%s","screenId":%d}
                                    """.formatted(seatNum, screenId)))
                    .andExpect(status().isCreated());
        }
        mockMvc.perform(post("/api/seats")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"seatNumber":"A1","screenId":%d}
                                """.formatted(screenId)))
                .andExpect(status().isConflict());
        mockMvc.perform(post("/api/seats")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"seatNumber":"Z1","screenId":99999}
                                """))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/seats/screen/" + screenId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));

        // Shows
        LocalDateTime start = LocalDateTime.now().plusDays(2).withNano(0);
        LocalDateTime end = start.plusMinutes(190);
        DateTimeFormatter fmt = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

        MvcResult showRes = mockMvc.perform(post("/api/shows")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"movieId":%d,"screenId":%d,"startTime":"%s","endTime":"%s","ticketPrice":250.00}
                                """.formatted(movieId, screenId, fmt.format(start), fmt.format(end))))
                .andExpect(status().isCreated())
                .andReturn();
        showId = ((Number) JsonPath.read(showRes.getResponse().getContentAsString(), "$.id")).longValue();

        // Non-overlapping second show on same screen
        LocalDateTime start2 = end.plusHours(1);
        LocalDateTime end2 = start2.plusMinutes(190);
        MvcResult showRes2 = mockMvc.perform(post("/api/shows")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"movieId":%d,"screenId":%d,"startTime":"%s","endTime":"%s","ticketPrice":300.00}
                                """.formatted(movieId, screenId, fmt.format(start2), fmt.format(end2))))
                .andExpect(status().isCreated())
                .andReturn();
        secondShowId = ((Number) JsonPath.read(showRes2.getResponse().getContentAsString(), "$.id")).longValue();

        // Overlapping show -> 409
        mockMvc.perform(post("/api/shows")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"movieId":%d,"screenId":%d,"startTime":"%s","endTime":"%s","ticketPrice":250.00}
                                """.formatted(movieId, screenId, fmt.format(start.plusMinutes(30)), fmt.format(end.plusMinutes(30)))))
                .andExpect(status().isConflict());

        // Invalid end time -> 400
        mockMvc.perform(post("/api/shows")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"movieId":%d,"screenId":%d,"startTime":"%s","endTime":"%s","ticketPrice":250.00}
                                """.formatted(movieId, screenId, fmt.format(end2.plusHours(2)), fmt.format(end2.plusHours(1)))))
                .andExpect(status().isBadRequest());

        // Invalid movie & screen IDs -> 404
        mockMvc.perform(post("/api/shows")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"movieId":99999,"screenId":%d,"startTime":"%s","endTime":"%s","ticketPrice":250.00}
                                """.formatted(screenId, fmt.format(end2.plusHours(1)), fmt.format(end2.plusHours(4)))))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/shows")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"movieId":%d,"screenId":99999,"startTime":"%s","endTime":"%s","ticketPrice":250.00}
                                """.formatted(movieId, fmt.format(end2.plusHours(1)), fmt.format(end2.plusHours(4)))))
                .andExpect(status().isNotFound());

        // Public show retrieval endpoints -> 200
        mockMvc.perform(get("/api/shows")).andExpect(status().isOk());
        mockMvc.perform(get("/api/shows/" + showId)).andExpect(status().isOk());
        mockMvc.perform(get("/api/shows/movie/" + movieId)).andExpect(status().isOk());

        // Verify ShowSeats auto-created
        MvcResult seatsRes = mockMvc.perform(get("/api/shows/" + showId + "/seats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andReturn();
        List<Number> rawIds = JsonPath.read(seatsRes.getResponse().getContentAsString(), "$[*].id");
        showSeatIds = rawIds.stream().map(Number::longValue).toList();
    }

    @Test
    @Order(4)
    void bookingAndCancellationAndConcurrency() throws Exception {
        // Register & login second customer
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Test Customer 2","email":"cust2@test.com","password":"Password@123"}
                                """))
                .andExpect(status().isCreated());
        MvcResult login2 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"cust2@test.com","password":"Password@123"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        secondCustomerToken = JsonPath.read(login2.getResponse().getContentAsString(), "$.token");

        // Duplicate seat IDs -> 400
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"showId":%d,"seatIds":[%d,%d]}
                                """.formatted(showId, showSeatIds.get(0), showSeatIds.get(0))))
                .andExpect(status().isBadRequest());

        // Invalid seat ID -> 404
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"showId":%d,"seatIds":[99999]}
                                """.formatted(showId)))
                .andExpect(status().isNotFound());

        // Seat belonging to another show -> 404
        Long otherShowSeatId = showSeatRepository.findByShowId(secondShowId).get(0).getId();
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"showId":%d,"seatIds":[%d]}
                                """.formatted(showId, otherShowSeatId)))
                .andExpect(status().isNotFound());

        // Valid multi-seat booking (2 seats * 250.00 = 500.00)
        MvcResult bookingRes = mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"showId":%d,"seatIds":[%d,%d]}
                                """.formatted(showId, showSeatIds.get(0), showSeatIds.get(1))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(500.0))
                .andExpect(jsonPath("$.status").value("CONFIRMED"))
                .andReturn();
        bookingId = ((Number) JsonPath.read(bookingRes.getResponse().getContentAsString(), "$.id")).longValue();

        // History & get by ID
        mockMvc.perform(get("/api/bookings/my").header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
        mockMvc.perform(get("/api/bookings/" + bookingId).header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk());

        // Second customer cannot access or cancel customer 1's booking
        mockMvc.perform(get("/api/bookings/" + bookingId).header("Authorization", "Bearer " + secondCustomerToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(patch("/api/bookings/" + bookingId + "/cancel").header("Authorization", "Bearer " + secondCustomerToken))
                .andExpect(status().isNotFound());

        // Genuine concurrent double-booking test on seat 3 (index 2)
        Long contestedSeatId = showSeatIds.get(2);
        CountDownLatch startGate = new CountDownLatch(1);
        ExecutorService pool = Executors.newFixedThreadPool(2);

        Callable<Integer> attempt1 = () -> {
            startGate.await();
            return mockMvc.perform(post("/api/bookings")
                            .header("Authorization", "Bearer " + customerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(String.format("{\"showId\":%d,\"seatIds\":[%d]}", showId, contestedSeatId)))
                    .andReturn().getResponse().getStatus();
        };
        Callable<Integer> attempt2 = () -> {
            startGate.await();
            return mockMvc.perform(post("/api/bookings")
                            .header("Authorization", "Bearer " + secondCustomerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(String.format("{\"showId\":%d,\"seatIds\":[%d]}", showId, contestedSeatId)))
                    .andReturn().getResponse().getStatus();
        };

        Future<Integer> f1 = pool.submit(attempt1);
        Future<Integer> f2 = pool.submit(attempt2);
        startGate.countDown();
        int s1 = f1.get();
        int s2 = f2.get();
        pool.shutdown();

        assertThat(List.of(s1, s2)).containsExactlyInAnyOrder(201, 409);

        long confirmedCountForSeat = bookingRepository.findAll().stream()
                .filter(b -> b.getStatus() == BookingStatus.CONFIRMED)
                .flatMap(b -> bookingSeatRepository.findByBookingId(b.getId()).stream())
                .filter(bs -> bs.getShowSeat().getId().equals(contestedSeatId))
                .count();
        assertThat(confirmedCountForSeat).isEqualTo(1);

        // Cancel booking -> seats released & history preserved
        mockMvc.perform(patch("/api/bookings/" + bookingId + "/cancel")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        // Repeated cancel -> 200 idempotent CANCELLED
        mockMvc.perform(patch("/api/bookings/" + bookingId + "/cancel")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        assertThat(bookingRepository.findById(bookingId).orElseThrow().getStatus())
                .isEqualTo(BookingStatus.CANCELLED);
        assertThat(showSeatRepository.findById(showSeatIds.get(0)).orElseThrow().getStatus())
                .isEqualTo(SeatStatus.AVAILABLE);

        // Released seat can be booked again
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + secondCustomerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"showId":%d,"seatIds":[%d]}
                                """.formatted(showId, showSeatIds.get(0))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        // Admin bookings view
        mockMvc.perform(get("/api/admin/bookings").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }
}
