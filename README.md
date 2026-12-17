# 🎬 CineBook – Movie Ticket Booking System

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-Backend-6DB33F?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-21-orange)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38BDF8?logo=tailwindcss&logoColor=white)

## 📌 Project Overview

CineBook is a full-stack movie ticket booking application that provides a centralized platform for customers to discover movies, explore theatres, select showtimes, choose seats and book movie tickets.

The application includes a dedicated admin portal for managing movies, theatres, screens, seats, showtimes and customer bookings.

The system integrates a responsive React frontend with a Spring Boot REST API backend and MySQL database, using JWT-based authentication and role-based authorization.

## ✨ Features

### Customer Portal

- User registration and login
- Secure JWT authentication
- Browse available movies
- Search movies and view movie details
- Explore theatres and showtimes
- Interactive seat selection
- Seat availability tracking
- Movie ticket booking
- Booking confirmation
- View booking history
- Cancel bookings

### Admin Portal

- Role-based admin access
- Admin dashboard
- Add, edit and manage movies
- Upload movie posters directly from local devices
- External poster URL support
- Movie poster preview
- Theatre management
- Screen management
- Seat management
- Showtime scheduling
- Ticket price management
- Customer booking management

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, TypeScript, Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Routing | React Router DOM |
| API Integration | Axios |
| Form Management | React Hook Form |
| Validation | Zod |
| State Management | Context API |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT |
| ORM | Spring Data JPA, Hibernate |
| Database | MySQL |
| Build Tool | Maven |
| Image Upload | MultipartFile, FormData |
| Version Control | Git and GitHub |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Customer] --> C[React Frontend]
    B[Administrator] --> C
    C -->|REST API / Axios| D[Spring Boot Backend]
    D --> E[Spring Security and JWT]
    E --> F[Controllers]
    F --> G[Service Layer]
    G --> H[JPA Repositories]
    H --> I[(MySQL Database)]
    G --> J[Movie Poster Storage]
```

## 📂 Project Structure

```
Movie-Ticket-Booking/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   ├── vite.config.ts
│   └── .env.example
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/moviebooking/
│   │   │   │   ├── config/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── enums/
│   │   │   │   ├── exception/
│   │   │   │   ├── repository/
│   │   │   │   ├── security/
│   │   │   │   └── service/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
└── README.md
```

## 🗄️ Database Design

The application uses MySQL with the following core tables:

| Table | Purpose |
|---|---|
| users | Customer and administrator accounts |
| movies | Movie information and poster paths |
| theatres | Theatre information |
| screens | Screens associated with theatres |
| seats | Physical screen seats |
| shows | Movie schedules and ticket prices |
| show_seats | Show-specific seat availability |
| bookings | Customer booking information |
| booking_seats | Seats associated with bookings |

## 🚀 Getting Started

### Prerequisites

- Java JDK 21
- Node.js 22 or a compatible version
- npm
- MySQL Server
- Git
- VS Code or IntelliJ IDEA

### 1. Clone the Repository

```bash
git clone https://github.com/SiddarthaGurrala/Movie-Ticket-Booking.git
cd Movie-Ticket-Booking
```

### 2. Database Configuration

Open MySQL Workbench and execute:

```sql
CREATE DATABASE IF NOT EXISTS movie_booking_db;
```

Ensure the MySQL server is running on port 3306.

### 3. Backend Setup

Open a PowerShell terminal:

```powershell
cd backend
```

Configure the required environment variables:

```powershell
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"

$bytes = New-Object byte[] 64
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Start the Spring Boot application:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs at:

```
http://localhost:8080
```

Hibernate creates or updates the required database tables according to the application configuration.

Keep the JWT secret consistent across restarts if existing authentication tokens must remain valid.

### 4. Frontend Setup

Open a separate terminal from the project root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
```

Check the API configuration in `.env.example` and `vite.config.ts`. Configure the backend URL if required.

Start the frontend:

```powershell
npm run dev
```

Open the application:

```
http://localhost:5173
```

## 🔐 Admin Access

Register a dedicated account through the application.

For authorized local development, an existing account can be promoted to ADMIN using MySQL:

```sql
USE movie_booking_db;

UPDATE users
SET role = 'ADMIN'
WHERE email = 'YOUR_ADMIN_EMAIL';
```

Log out and log in again to obtain an updated authentication token.

Admin portal:

```
http://localhost:5173/admin/dashboard
```

In production, administrator accounts should be provisioned through a secure administrative process.

## 📡 Core REST APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register customer |
| POST | /api/auth/login | Authenticate user |
| GET | /api/users/me | Retrieve user profile |
| GET | /api/movies | Retrieve movies |
| GET | /api/movies/{id} | Retrieve movie details |
| GET | /api/theatres | Retrieve theatres |
| GET | /api/shows/movie/{movieId} | Retrieve movie shows |
| GET | /api/shows/{showId}/seats | Retrieve show seats |
| POST | /api/bookings | Create booking |
| GET | /api/bookings/my | Retrieve booking history |
| PATCH | /api/bookings/{id}/cancel | Cancel booking |
| GET | /api/admin/bookings | Retrieve admin bookings |

Refer to the backend controller classes for complete endpoint definitions, request formats and authorization requirements.

## 🖼️ Movie Poster Upload

Administrators can provide movie posters using:

- Direct image upload from their device
- External image URLs

Uploaded image files are stored in the backend's configured upload directory, while their paths are referenced through the movie database records.

Local uploads are excluded from Git. Back up the upload directory separately when migrating the application.

## 🧪 Testing

### Frontend

```bash
npm run build
npm run lint
```

### Backend

```powershell
.\mvnw.cmd test
```

The backend includes integration test classes for movie booking APIs and movie poster uploads.

## 🔒 Security

- JWT-based authentication
- Role-based access control
- Protected customer and admin routes
- Spring Security authorization
- Password hashing
- Input validation
- Image upload validation
- Environment-based secret configuration

Never commit actual database passwords, JWT secrets or private environment files.

## 🔮 Future Enhancements

- Online payment gateway integration
- QR-code-based movie tickets
- Email and SMS booking notifications
- Movie ratings and reviews
- Personalized movie recommendations
- Cloud image storage
- Docker-based deployment
- Advanced booking analytics

## 👨‍💻 Development

Developed as a collaborative full-stack project during HCLTech technical training and hackathon activities.

**GitHub Repository:**  
https://github.com/SiddarthaGurrala/Movie-Ticket-Booking

---

⭐ If you find this project useful, consider starring the repository.
