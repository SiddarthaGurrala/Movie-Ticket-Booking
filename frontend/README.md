# CineBook frontend

Responsive movie ticket booking UI built with React, TypeScript, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, and React Hot Toast.

## Run locally

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

`.env.local` is ignored by Git. The example enables browser-local demo mode and contains no credentials. Demo bookings, admin catalogue changes, and seat reservations are stored in local storage and do not contact a payment provider or reserve real cinema seats.

To connect the Java backend, set `VITE_DEMO_MODE=false` and point `VITE_API_BASE_URL` to its API base URL. API failures are surfaced in the UI; the frontend does not fall back to demo data. Authentication expects `/auth/login` to return `{ "token": "...", "user": { "id": 1, "name": "...", "email": "...", "role": "USER" } }`. The existing register request uses `/auth/register`.

## Provisional API contract

The repository does not include backend source or API contract tests. These routes and direct JSON response shapes are provisional and must be aligned with the backend DTOs before live integration:

| Method | Path | Expected response |
| --- | --- | --- |
| GET | `/movies` | `Movie[]` |
| GET | `/movies/{id}` | `Movie` |
| POST | `/movies` | created `Movie` |
| PUT | `/movies/{id}` | updated `Movie` |
| DELETE | `/movies/{id}` | successful empty response |
| GET | `/theatres` | `Theatre[]` |
| GET | `/theatres/{id}` | `Theatre` |
| POST | `/theatres` | created `Theatre` |
| PUT | `/theatres/{id}` | updated `Theatre` |
| DELETE | `/theatres/{id}` | successful empty response |
| GET | `/shows?movieId={id}&date=YYYY-MM-DD` | `Show[]` |
| GET | `/shows` | `Show[]` |
| GET | `/shows/{id}` | `Show`, optionally including `bookedSeats` |
| POST | `/shows` | created `Show` |
| PUT | `/shows/{id}` | updated `Show` |
| DELETE | `/shows/{id}` | successful empty response |
| POST | `/bookings` | confirmed `Booking` with server-issued `id`/`bookingId`, status, seats, and total |
| GET | `/bookings/my` | authenticated user's `Booking[]` |
| GET | `/bookings` | admin `Booking[]` |

Movie records use `id`, `title`, `description`, `genre`, `duration`, `language`, `rating`, and `posterUrl`; theatre records use `id`, `name`, and `location`; shows use `id`, `movieId`, `theatreId`, `date`, `time`, and `price`. The frontend sends booking requests as `{ "showId": "...", "seats": ["A1"] }`. Cancellation is available only in demo mode until the backend exposes and authorizes a cancellation contract. JWTs are sent in the `Authorization: Bearer ...` header; HTTP 401 responses clear the local session.

## Checks

```powershell
npm run build
npm run lint
```
