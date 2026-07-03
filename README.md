# Restaurant Reservation Management System (RRMS)

A production-grade, full-stack Restaurant Reservation Management System designed using a clean, layered architecture. Built using **Node.js, Express, MongoDB (Mongoose)** on the backend and **React, Vite, and Vanilla CSS** on the frontend.

---

## 🚀 Live Deployment Details

- **Frontend Application (Vercel)**: [https://restaurant-reservation-system-client.vercel.app](https://restaurant-reservation-system-client.vercel.app)
- **Backend REST API (Render)**: [https://restaurant-reservation-system-api.onrender.com](https://restaurant-reservation-system-api.onrender.com)
- **Database (MongoDB Atlas)**: Cloud-hosted MongoDB cluster.

---

## 🛠️ Local Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas account or local MongoDB instance running (supports replica sets for transaction capabilities)

### 1. Server Configuration & Setup

1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server/` directory and populate it:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_signing_key
   NODE_ENV=development
   ```
4. Run the database seeder to establish initial tables, restaurant parameters, and test accounts:
   ```bash
   npm run seed
   ```
5. Start the server in development mode:
   ```bash
   npm run dev
   ```
   The backend API will run at `http://localhost:5000`.

### 2. Client Configuration & Setup

1. Navigate to the client folder:
   ```bash
   cd ../client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `client/` directory and specify the API endpoint:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the frontend hot-reloading development server:
   ```bash
   npm run dev
   ```
   The client application will run at `http://localhost:5173`.

---

## 🔑 Default Test Accounts (Pre-Seeded)

After running `npm run seed`, you can instantly log in with these credentials:

| Role | Email | Password | Purpose |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@restaurant.com` | `admin123` | Control table inventory, moderate status, review global stats. |
| **Customer** | `customer@restaurant.com` | `customer123` | Place table reservations, browse restaurant hours, cancel bookings. |

---

## 📝 Assumptions Made

1. **Dining Slot Duration**: All reservations are scheduled for a fixed block of **2 hours (120 minutes)**. Stay extensions or short dining sessions are not dynamically parsed.
2. **Single Restaurant Focus**: While the schema design is modular and supports multiple restaurants, the application operates on a single-restaurant model per administrator as per the assignment scope.
3. **Admin Creation Constraints**: Administrators are established via database seeding or the separate Restaurant Registration screen. Diners can register freely.
4. **Time Zone Bounds**: The backend calculates timeslots relative to midnight UTC to maintain query consistency across multiple client timezones.

---

## 🧠 Core Engineering Principles

### 1. Layered Clean Architecture (Separation of Concerns)
- **Routes Layer**: Simple endpoint bindings that chain input validations. No business rules are executed here.
- **Middleware Layer**: Enforces JWT parsing, role audits (RBAC), and centralized exception catches.
- **Controllers**: Thin controllers that unpack request parameters and route tasks to services, delegating any errors to `next(error)`.
- **Services (Business Logic)**: All validation algorithms, collision calculations, and optimization sorting rules live exclusively here.
- **Models (Mongoose)**: Manages database schemas and compound index specifications.

### 2. Reservation Overlap & Assignment Logic (The Engine)
- **Conflict Query Strategy**: Two bookings overlap if the requested start is less than the existing end, and requested end is greater than the existing start:
  $$(R_{\text{start}} < E_{\text{end}}) \quad \text{AND} \quad (E_{\text{start}} < R_{\text{end}})$$
- **Automatic Allocation (Best-Fit Algorithm)**:
  1. Filters tables where `capacity >= guestCount`.
  2. Runs the conflict query on MongoDB utilizing compound indexes (`{ table: 1, reservationDate: 1, reservationEndDate: 1, status: 1 }`).
  3. Sorts available tables ascending by `capacity` to select the smallest suitable table.
  4. Keeps physical Table IDs abstracted from customers. Returns **HTTP 409 Conflict** if all eligible tables are booked out.

### 3. ACID Concurrency Locking (Extra Feature)
To prevent race conditions where two clients book the last available table at the exact same millisecond, the allocation service utilizes **MongoDB/Mongoose Session Transactions**. The conflict checks and booking inserts execute atomically, ensuring double-booking is physically impossible.

### 4. Role-Based Access Control (RBAC) & Router Protection
- Client-side navigation guards verify user session permissions in `AuthContext` to restrict page routing.
- Backend API endpoints are protected using `authMiddleware` and `authorizeRoles` middleware blocks.
- **Strict Gateway Gatekeeping**: Customer accounts are locked out of the Admin portal login screen with clean redirects/alerts (`"This account belongs to Customer Portal."`) and vice-versa.

### 5. Production-Ready UI Security Features
- **Caps Lock Detection**: Displays instant visual warnings on password fields.
- **Show/Hide Password**: Integrated toggles on login/register inputs.
- **Password Strength Calculator**: Computes structural complexity in real-time.
- **Dynamic Date-Picker Bounds**: HTML5 calendar forms dynamically enforce `min` constraints to block past date selections.

---

## ⚠️ Known Limitations & Future Improvements

- **Dynamic Booking Slots**: Support dynamically sized dining blocks (e.g. 1 hour for coffees, 3 hours for large corporate parties).
- **Interactive Floor Map**: Implement SVG dining room layouts to let admins physically click and drag tables to adjust capacities.
- **Calendar Integrations**: Automatically generate iCal/Google Calendar invite payloads on successful reservation confirmation.
