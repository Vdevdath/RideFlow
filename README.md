# Bike Rental System

A full-stack bike rental platform with separate user and admin interfaces.

## Features

### User Frontend (Port 5173)
- Browse and search bikes
- User authentication (signup/login)
- Book bikes with date selection
- View booking history
- Cancel bookings

### Admin Panel (Port 5174)
- Admin authentication
- Bike management (CRUD operations)
- View and manage all bookings
- View all users
- Analytics dashboard

### Backend (Port 8080)
- Spring Boot REST API
- JWT authentication
- Role-based access control (USER, ADMIN)
- MySQL database

## Setup Instructions

### Prerequisites
- Java 21
- Node.js (latest)
- MySQL
- Maven

### Database Setup

1. Create MySQL database:
```sql
CREATE DATABASE bike_rental_db;
```

2. Set environment variable for MySQL password:
```bash
export DB_PASSWORD=your_mysql_password
```
(On Windows: `set DB_PASSWORD=your_mysql_password`)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Build and run:
```bash
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### Create Admin User

After the backend starts, you need to create an admin user in the database:

```sql
INSERT INTO users (email, password, name, phone, role)
VALUES ('devdath@rideflow.com', '$2a$10$D3V4tH.7uP8qZ5Y9W1xKROe6X2f4LmN5oP9qR8sT3uV7wX1yZ2aC', 'Devdath', '9876543210', 'ADMIN');
```

This creates an admin user with:
- Email: `devdath@rideflow.com`
- Name: `Devdath`
- Password: `devdathvinod123`

### User Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run development server:
```bash
npm run dev
```

The user frontend will start on `http://localhost:5173`

### Admin Frontend Setup

1. Navigate to admin-frontend directory:
```bash
cd admin-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run development server:
```bash
npm run dev
```

The admin panel will start on `http://localhost:5174`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Bikes (Public)
- `GET /api/bikes` - Get all bikes
- `GET /api/bikes/{id}` - Get bike by ID

### Bikes (Admin only)
- `POST /api/bikes` - Add new bike
- `PUT /api/bikes/{id}` - Update bike
- `DELETE /api/bikes/{id}` - Delete bike

### Bookings
- `POST /api/bookings` - Create booking (authenticated)
- `GET /api/bookings/my-bookings` - Get user's bookings (authenticated)
- `GET /api/bookings` - Get all bookings (admin only)
- `PUT /api/bookings/{id}/status` - Update booking status (admin only)
- `PUT /api/bookings/{id}/cancel` - Cancel booking (authenticated)

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `GET /api/admin/analytics` - Get analytics (admin only)

## Testing the System

1. **Start all services**:
   - Backend (port 8080)
   - User frontend (port 5173)
   - Admin frontend (port 5174)

2. **Test user flow**:
   - Go to `http://localhost:5173`
   - Click "Sign Up" and create a new user account
   - Login with your credentials
   - Browse bikes and click "Book ride" on any bike
   - Select dates and confirm booking
   - Click "My Bookings" to see your booking history

3. **Test admin flow**:
   - Go to `http://localhost:5174`
   - Login with admin credentials:
     - Email: `devdath@rideflow.com`
     - Password: `Devdathvinod123`
   - View analytics dashboard
   - Add/edit/delete bikes
   - View all bookings
   - View all users
   - Update booking status

## Security Notes

- JWT tokens are used for authentication
- Tokens expire after 24 hours
- Passwords are hashed using BCrypt
- Admin endpoints are protected with role-based access control
- In production, change the JWT secret in `application.properties`

## Project Structure

```
Bike Rental System/
├── backend/                 # Spring Boot backend
│   ├── src/main/java/
│   │   ├── auth/            # Authentication controllers
│   │   ├── admin/           # Admin endpoints
│   │   ├── bike/            # Bike entities and controllers
│   │   ├── booking/         # Booking entities and controllers
│   │   ├── user/            # User entities and repositories
│   │   └── security/        # JWT and Security config
│   └── src/main/resources/
│       └── application.properties
├── frontend/                # React user frontend
│   └── src/
│       ├── App.jsx          # Main component with auth & booking
│       └── App.css
└── admin-frontend/          # React admin panel
    └── src/
        ├── components/
        │   ├── Login.jsx
        │   ├── Dashboard.jsx
        │   ├── BikeManagement.jsx
        │   ├── BookingManagement.jsx
        │   └── UserManagement.jsx
        └── App.jsx
```
