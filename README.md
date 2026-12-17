# RideFlow – Full-Stack Bike Rental Platform

A full-stack online bike rental platform that allows customers to explore bikes, make bookings and complete payments, while providing administrators with a dedicated dashboard to manage bikes, bookings, users and payments.

Built using **React, Spring Boot, MySQL and Razorpay**, RideFlow demonstrates full-stack development, REST API integration, authentication and payment gateway integration.

## 📸 Project Screenshots

### Customer Homepage
![RideFlow Customer Homepage](screenshots/homepage.png)

### Bike Listings
![RideFlow Bike Listings](screenshots/bike-listing.png)

### Admin Dashboard
![RideFlow Admin Dashboard](screenshots/admin-dashboard.png)

## Features

### Customer Application
- Browse and explore available bikes.
- Search and select bikes for rental.
- User registration and login.
- Secure JWT-based authentication.
- Book bikes by selecting rental dates.
- Complete payments through Razorpay.
- View booking history.
- Cancel bookings.

### Admin Dashboard
- Secure administrator login.
- Dashboard with booking and business analytics.
- Add, update and delete bikes.
- View and manage customer bookings.
- Manage registered users.
- Monitor payment records and payment statuses.

### Backend
- RESTful APIs built using Spring Boot.
- JWT-based authentication.
- Role-based authorization for customers and administrators.
- MySQL database integration.
- BCrypt password hashing.
- Booking and payment management.
- Razorpay payment gateway integration.

## Technology Stack

| Component | Technologies |
|---|---|
| Customer Frontend | React, Vite, JavaScript, CSS |
| Admin Frontend | React, Vite, JavaScript, CSS |
| Backend | Java 21, Spring Boot |
| Database | MySQL 8 |
| Authentication | JWT, BCrypt |
| Payment Gateway | Razorpay |
| Build Tool | Maven |
| Version Control | Git, GitHub |

## Project Architecture

```text
RideFlow/
│
├── frontend/                 # Customer application
│   ├── src/
│   ├── public/
│   └── package.json
│
├── admin-frontend/           # Admin dashboard
│   ├── src/
│   │   └── components/
│   └── package.json
│
├── backend/                  # Spring Boot application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/rideflow/bikerental/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw.cmd
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Install the following before running the project:

- Java Development Kit (JDK) 21
- Node.js and npm
- MySQL 8
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Vdevdath/RideFlow.git
cd RideFlow
```

### 2. Database Configuration

Create the MySQL database:

```sql
CREATE DATABASE bike_rental_db;
```

Configure the required environment variables for your local MySQL database, JWT secret and Razorpay test credentials.

For Windows PowerShell, for example:

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
$env:JWT_SECRET = "your_base64_encoded_secret"
$env:RAZORPAY_KEY_ID = "your_razorpay_test_key"
$env:RAZORPAY_KEY_SECRET = "your_razorpay_test_secret"
```

Use your own credentials. Never commit passwords, secret keys or private configuration files to GitHub.

Refer to `backend/src/main/resources/application.properties.example` for the configuration template.

Create your local `application.properties` from that template and ensure the environment variables are configured before starting the backend.

### 3. Run the Backend

Open a terminal:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Backend URL:

`http://localhost:8080`

### 4. Run the Customer Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Customer application:

`http://localhost:5173`

### 5. Run the Admin Dashboard

Open another terminal:

```bash
cd admin-frontend
npm install
npm run dev
```

Admin dashboard:

`http://localhost:5174`

All three services must be running for the complete application workflow.

## API Overview

The backend exposes REST APIs for the following operations:

| Module | Operations |
|---|---|
| Authentication | Registration and login |
| Bikes | Retrieve, add, update and delete bikes |
| Bookings | Create, retrieve, cancel and manage bookings |
| Payments | Payment order creation and verification |
| Administration | User management and analytics |

### Authentication
- `POST /api/auth/register` – Register a new customer.
- `POST /api/auth/login` – Authenticate a user.

### Bikes
- `GET /api/bikes` – Retrieve available bikes.
- `GET /api/bikes/{id}` – Retrieve a bike by ID.
- `POST /api/bikes` – Add a bike (Admin).
- `PUT /api/bikes/{id}` – Update a bike (Admin).
- `DELETE /api/bikes/{id}` – Delete a bike (Admin).

### Bookings
- `POST /api/bookings` – Create a booking.
- `GET /api/bookings/my-bookings` – Retrieve customer bookings.
- `GET /api/bookings` – Retrieve all bookings (Admin).
- `PUT /api/bookings/{id}/status` – Update booking status (Admin).
- `PUT /api/bookings/{id}/cancel` – Cancel a booking.

### Administration
- `GET /api/admin/users` – Retrieve registered users.
- `GET /api/admin/analytics` – Retrieve dashboard analytics.

## Security

RideFlow implements several security measures:

- JWT-based authentication.
- Role-based access control.
- BCrypt password hashing.
- Protected administrative endpoints.
- Environment-based configuration for sensitive credentials.
- Razorpay payment verification.

**Note:** The repository does not contain production credentials. Configure your own local environment variables before running the application.

## Future Improvements

- Cloud deployment of frontend and backend services.
- Cloud-hosted database integration.
- Automated testing and CI/CD pipeline.
- Enhanced booking and availability management.
- Production payment gateway configuration.

## Author

**Devdath Vinod**

B.Tech Computer Science and Engineering

GitHub: [Vdevdath](https://github.com/Vdevdath)

---

*RideFlow – Making bike rentals simpler through technology.*
```
