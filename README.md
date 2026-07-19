# Bolt Cloud — Device Management Module

IoT device management & monitoring backend, built as part of the Bolt IoT Web Development
Assured Internship. This is **Sprint 1** of the project: Authentication + Device CRUD.

## Tech Stack
Node.js · Express · MongoDB (Mongoose) · JWT · bcrypt.js

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your values:
   ```
   cp .env.example .env
   ```
   - `MONGO_URI` — use a free MongoDB Atlas cluster, or a local MongoDB instance
   - `JWT_SECRET` — any long random string

3. Run in dev mode (auto-restarts on file changes):
   ```
   npm run dev
   ```

4. Server starts at `http://localhost:5000`. Check it's alive:
   ```
   GET http://localhost:5000/api/health
   ```

## API Endpoints

### Auth

| Method | Route              | Auth required | Description              |
|--------|---------------------|----------------|--------------------------|
| POST   | /api/auth/signup     | No             | Register a new user      |
| POST   | /api/auth/login       | No             | Login, returns JWT token |
| GET    | /api/auth/me           | Yes            | Get current logged-in user |

**Signup body:**
```json
{
  "name": "Abhishek Kumar",
  "email": "abhishek@example.com",
  "password": "password123"
}
```

**Login body:**
```json
{
  "email": "abhishek@example.com",
  "password": "password123"
}
```

Both return a `token` — send it on protected routes as:
```
Authorization: Bearer <token>
```

### Devices (all routes require auth)

| Method | Route             | Description                    |
|--------|--------------------|---------------------------------|
| POST   | /api/devices        | Register a new device          |
| GET    | /api/devices         | Get all devices for logged-in user |
| GET    | /api/devices/:id      | Get a single device             |
| PUT    | /api/devices/:id       | Update a device                 |
| DELETE | /api/devices/:id        | Delete a device                 |

**Create device body:**
```json
{
  "name": "Living Room Sensor",
  "deviceId": "BOLT-001",
  "type": "temperature"
}
```

## Design notes (for the code explanation video)

- **Password security:** passwords are hashed with bcrypt before saving (via a Mongoose
  `pre("save")` hook), and the field is excluded from queries by default (`select: false`)
  unless explicitly requested during login.
- **Auth middleware:** `protect` in `middleware/auth.js` verifies the JWT on every protected
  route and attaches the logged-in user to `req.user`, so controllers never re-verify auth.
- **Ownership scoping:** every device query filters by `owner: req.user._id`, so users can
  only see/edit/delete their own devices — this is enforced at the database query level,
  not just checked after fetching.
- **Threshold field on Device:** already scaffolded (unused for now) so Sprint 3 (alerting)
  doesn't require a schema migration later.

## What's next (future sprints)
- Sprint 2: Real-time data ingestion endpoint + Socket.io live dashboard
- Sprint 3: Threshold-based alerting + email notifications
- Sprint 4: Redis caching + rate limiting
- Sprint 5: Docker + CI/CD + deployment
