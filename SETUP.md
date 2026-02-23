# Bus Booking – Setup Guide

## Database connected

PostgreSQL and Redis are running in Docker. The database is migrated and seeded with sample data.

---

## Run the site

### 1. Ensure Docker is running

```bash
docker compose up -d
```

PostgreSQL runs on **port 5434** (to avoid conflict with a local PostgreSQL). Redis runs on 6379.

### 2. Start backend

```bash
cd backend && npm run dev
```

Backend: http://localhost:3001

**Important:** If the backend was running before, stop it and start it again so it uses the updated `.env` and database settings.

### 3. Start frontend

```bash
cd frontend && npm run dev
```

Frontend: http://localhost:5173

---

## Test the database

1. **Health:** http://localhost:3001/api/health  
   - `database: ok` confirms PostgreSQL is connected.

2. **Bus search:**  
   - Open http://localhost:5173  
   - Click **Search Buses**  
   - From: Bangalore, To: Chennai, Date: 2026-03-01  
   - You should see buses from the seed data.

3. **Auth:**  
   - Login with `adarsh@example.com` / `password123`  
   - Or register a new user.

---

## Database credentials (.env)

- **DATABASE_URL:** `postgresql://postgres:postgres@localhost:5434/bus_booking`
- **REDIS_URL:** `redis://localhost:6379`
- **JWT_SECRET:** Set in `.env` (min 32 characters)

---

## Useful commands

| Command | Description |
|--------|-------------|
| `docker compose up -d` | Start PostgreSQL and Redis |
| `cd backend && npx prisma migrate deploy` | Run migrations |
| `cd backend && npm run db:seed` | Seed sample data |
| `npm run dev` | Start backend and frontend (from project root) |
