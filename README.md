# 🚌 TransitTrack — Real-Time Public Transport Tracking

A production-ready MERN stack application for real-time public transport tracking in small cities.

## 🧱 Tech Stack

- **Frontend**: React + Vite, Tailwind CSS, Leaflet.js, Socket.IO client
- **Backend**: Node.js, Express.js, MongoDB, Socket.IO, JWT

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB running locally (`mongodb://localhost:27017`) or a MongoDB Atlas URI

---

### 1. Clone & Setup

```bash
git clone <repo-url>
cd Transport_tracking
```

---

### 2. Backend Setup

```bash
cd server
npm install
```

Edit `.env` if needed:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/transport_tracking
JWT_SECRET=your_super_secret_jwt_key_change_in_production
CLIENT_URL=http://localhost:5173
```

Seed demo data:
```bash
node seed.js
```

Start the server:
```bash
npm run dev
```

Server runs at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 🔑 Demo Accounts

| Role   | Email              | Password  |
|--------|--------------------|-----------|
| Admin  | admin@demo.com     | admin123  |
| Driver | driver@demo.com    | driver123 |
| User   | user@demo.com      | user123   |

---

## 📁 Project Structure

```
Transport_tracking/
├── client/                  # React frontend
│   └── src/
│       ├── components/      # Navbar, LiveMap, Modal, StatsCard, Spinner
│       ├── context/         # AuthContext, ThemeContext
│       ├── hooks/           # useSocket (real-time)
│       ├── pages/           # Landing, Login, Register, UserDashboard, DriverDashboard, AdminPanel
│       └── services/        # api.js (Axios), socket.js (Socket.IO)
│
└── server/                  # Express backend
    ├── controllers/         # authController, routeController, locationController, vehicleController, userController
    ├── middlewares/         # JWT auth middleware
    ├── models/              # User, Route, Vehicle, LiveTracking
    ├── routes/              # auth, routes, location, vehicles, users
    ├── sockets/             # Socket.IO handler
    └── seed.js              # Demo data seeder
```

---

## ⚡ Real-Time Flow

1. Driver logs in → opens Driver Dashboard → clicks **Start Trip**
2. Browser Geolocation API watches position every ~2s
3. Driver emits `locationUpdate` via Socket.IO → `{ vehicleId, lat, lng, speed }`
4. Server broadcasts `receiveLocation` to all connected clients
5. User Dashboard listens → updates bus marker on Leaflet map in real-time

---

## 🗺️ Map

Uses **OpenStreetMap** via Leaflet.js — no API key required.

---

## 🔌 API Endpoints

| Method | Endpoint                  | Auth         | Description           |
|--------|---------------------------|--------------|-----------------------|
| POST   | /api/auth/register        | Public       | Register user/driver  |
| POST   | /api/auth/login           | Public       | Login                 |
| GET    | /api/auth/me              | Any role     | Get current user      |
| GET    | /api/routes               | Public       | Get all routes        |
| POST   | /api/routes               | Admin        | Create route          |
| PUT    | /api/routes/:id           | Admin        | Update route          |
| DELETE | /api/routes/:id           | Admin        | Delete route          |
| GET    | /api/vehicles             | Authenticated| Get all vehicles      |
| POST   | /api/vehicles             | Admin        | Create vehicle        |
| GET    | /api/vehicles/my-vehicle  | Driver       | Get driver's vehicle  |
| GET    | /api/location/live        | Public       | All live vehicles     |
| POST   | /api/location/update      | Driver       | Update location       |
| POST   | /api/location/end-trip    | Driver       | End trip              |
| GET    | /api/users                | Admin        | Get all users         |
| GET    | /api/users/drivers        | Admin        | Get all drivers       |
