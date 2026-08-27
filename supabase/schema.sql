-- ============================================================
-- Cloud-Based Blood Donation & Emergency Request Management
-- Run this in the Supabase SQL editor (Project > SQL Editor)
-- ============================================================

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  blood_group text check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  city text,
  is_donor boolean default true,
  last_donation_date date,
  created_at timestamptz default now()
);

-- 2. BLOOD REQUESTS
create table if not exists public.blood_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references public.profiles(id) on delete cascade,
  patient_name text not null,
  blood_group text not null check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  units_needed int not null default 1,
  hospital_name text not null,
  city text not null,
  urgency text not null default 'normal' check (urgency in ('normal','urgent','critical')),
  status text not null default 'open' check (status in ('open','fulfilled','cancelled')),
  contact_phone text not null,
  created_at timestamptz default now()
);

-- 3. DONATIONS (a donor responding to / fulfilling a request)
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.blood_requests(id) on delete cascade,
  donor_id uuid references public.profiles(id) on delete cascade,
  status text not null default 'pledged' check (status in ('pledged','completed','withdrawn')),
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.blood_requests enable row level security;
alter table public.donations enable row level security;

-- Profiles: anyone logged in can view basic donor info, but only the
-- owner can edit their own row. Phone numbers are exposed only via
-- the donations/requests relationship in the app layer if needed.
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Blood requests: any authenticated user can read open requests;
-- only the requester can create/update/cancel their own request.
create policy "Requests are viewable by authenticated users"
  on public.blood_requests for select
  to authenticated
  using (true);

create policy "Users can create their own requests"
  on public.blood_requests for insert
  to authenticated
  with check (auth.uid() = requester_id);

create policy "Requesters can update their own requests"
  on public.blood_requests for update
  to authenticated
  using (auth.uid() = requester_id);

-- Donations: donor can see/create their own pledges; requester can
-- see who pledged to their request.
create policy "Donors can view their own donations"
  on public.donations for select
  to authenticated
  using (
    auth.uid() = donor_id
    or auth.uid() in (
      select requester_id from public.blood_requests where id = request_id
    )
  );

create policy "Donors can pledge to requests"
  on public.donations for insert
  to authenticated
  with check (auth.uid() = donor_id);

create policy "Donors can update their own pledge status"
  on public.donations for update
  to authenticated
  using (auth.uid() = donor_id);

-- ============================================================
-- Realtime: enable so the frontend gets live updates on new
-- requests / status changes (Supabase Dashboard > Database >
-- Replication, or via SQL below)
-- ============================================================
alter publication supabase_realtime add table public.blood_requests;
alter publication supabase_realtime add table public.donations;
