Cloud-Based Blood Donation and Emergency Request Management System

A cloud-native blood donation platform built with React and Supabase (Auth, PostgreSQL, Realtime).

Architecture

User -> React Application -> Supabase Cloud -> PostgreSQL Database

Supabase handles authentication, the database, row-level security, and realtime - no separate backend server is required.

Features
Email/password authentication (Supabase Auth)
Donor profile management (blood group, city, availability)
Post emergency blood requests (patient, hospital, urgency, units needed)
Browse/filter open requests by blood group, with realtime updates
Pledge to donate against a request
Row-Level Security so users can only edit their own data
Setup
1. Create a Supabase project

Go to supabase.com, create a project, then in the SQL Editor run supabase/schema.sql from this repo. This creates the tables, RLS policies, and enables realtime.

2. Configure environment variables

cp .env.example .env

Fill in your Supabase project URL and anon key (Project Settings -> API).

3. Run locally

npm install
npm run dev

App will be available at http://localhost:5173.

Tech Stack
Frontend: React 19 + Vite + React Router
Backend: Supabase (PostgreSQL, Auth, Realtime, RLS)
Folder Structure

src/
context/AuthContext.jsx # auth state provider
components/ # Navbar, ProtectedRoute
pages/ # Home, Login, Signup, Dashboard, Requests, NewRequest, Profile
supabaseClient.js # Supabase client init
supabase/schema.sql # DB schema + RLS policies
