# CineBook frontend

Responsive movie ticket booking UI built with React, TypeScript, Vite, Tailwind CSS, React Router, Axios, React Hook Form, Zod, and React Hot Toast.

## Run locally

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

`.env.local` is ignored by Git and contains no credentials. Set `VITE_API_BASE_URL` to the backend API base URL; the example uses `http://localhost:8080/api`. The frontend calls the backend directly, sends JWTs in `Authorization: Bearer ...` headers for protected requests, and surfaces API errors instead of falling back to local mock data.

## Movie poster images

The admin movie form accepts an external image URL or a JPG, JPEG, PNG, or WEBP upload up to 5 MB. Uploads use the existing `POST /api/movies` and `PUT /api/movies/{id}` routes as multipart requests (`movie` JSON part and `poster` file part); JSON requests with external `posterUrl` values remain supported. Uploads and movie changes require an authenticated ADMIN account. Uploaded image paths are stored in the existing `poster_url` field and served publicly from `/uploads/movies/{generated-filename}`.

The backend stores files in `uploads/movies` by default. Set `MOVIE_POSTER_UPLOAD_DIR` to a persistent directory or mounted volume to retain images across deployments/restarts. `CORS_ALLOWED_ORIGINS` accepts a comma-separated list of frontend origins; for another device on the network, configure the frontend API URL and include that frontend origin, and make the backend host reachable from the device. Generated poster paths are relative and do not contain a machine-specific hostname.

## Backend API integration

The backend is the source of truth for request and response contracts. Movie listing and details use `/api/movies`; admin movie create and update accept JSON when an external poster URL is used or multipart form data when a local poster is uploaded. Uploaded image paths are returned in `posterUrl` and served from `/uploads/movies/{generated-filename}`.

## Checks

```powershell
npm run build
npm run lint
```
