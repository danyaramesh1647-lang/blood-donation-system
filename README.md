# Cloud-Based Blood Donation and Emergency Request Management System

A cloud-native blood donation platform built with **React**, **Supabase** (Auth, PostgreSQL, Realtime), and **Docker**.

## Architecture
```
User → React Application (Docker container) → Supabase Cloud → PostgreSQL Database
```
Supabase handles authentication, the database, row-level security, and realtime — no separate backend server is required.

## Features
- Email/password authentication (Supabase Auth)
- Donor profile management (blood group, city, availability)
- Post emergency blood requests (patient, hospital, urgency, units needed)
- Browse/filter open requests by blood group, with **realtime** updates
- Pledge to donate against a request
- Row-Level Security so users can only edit their own data

## Setup

### 1. Create a Supabase project
Go to [supabase.com](https://supabase.com), create a project, then in the SQL Editor run `supabase/schema.sql` from this repo. This creates the tables, RLS policies, and enables realtime.

### 2. Configure environment variables
```bash
cp .env.example .env
```
Fill in your Supabase project URL and anon key (Project Settings → API).

### 3. Run locally
```bash
npm install
npm run dev
```

### 4. Run with Docker
```bash
docker build \
  --build-arg VITE_SUPABASE_URL=your-url \
  --build-arg VITE_SUPABASE_ANON_KEY=your-key \
  -t blood-donation-app .

docker run -p 3000:80 blood-donation-app
```
Or with docker-compose (reads `.env`):
```bash
docker-compose up --build
```
App will be available at `http://localhost:3000`.

## Tech Stack
- **Frontend:** React 19 + Vite + React Router
- **Backend:** Supabase (PostgreSQL, Auth, Realtime, RLS)
- **Containerization:** Docker + nginx (multi-stage build)

## Folder Structure
```
src/
  context/AuthContext.jsx   # auth state provider
  components/               # Navbar, ProtectedRoute
  pages/                    # Home, Login, Signup, Dashboard, Requests, NewRequest, Profile
  supabaseClient.js         # Supabase client init
supabase/schema.sql         # DB schema + RLS policies
Dockerfile, nginx.conf, docker-compose.yml
```
