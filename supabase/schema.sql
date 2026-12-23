-- ==============================================================================
-- PestPatrol – Smart Home Pest Management System
-- Supabase PostgreSQL Database Schema & Row Level Security (RLS) Policies
-- Project by: NARENDRAN T (2522K1747, II CS B)
-- ==============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE (extends auth.users)
-- ------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text default '',
  household_name text default '',
  property_type text default 'Apartment' check (property_type in ('Apartment', 'Independent House', 'Villa', 'Shared Home', 'Other')),
  household_size integer default 2 check (household_size >= 1 and household_size <= 50),
  address text default '',
  has_children boolean default false,
  has_pets boolean default false,
  email_reminders boolean default true,
  avatar_url text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 2. PEST REPORTS TABLE
-- ------------------------------------------------------------------------------
create table if not exists public.pest_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pest_name text not null,
  scientific_name text default '',
  category text not null default 'Insect',
  confidence integer not null default 0 check (confidence >= 0 and confidence <= 100),
  risk_level text not null default 'Low' check (risk_level in ('Low', 'Medium', 'High')),
  status text not null default 'Active' check (status in ('Active', 'Monitoring', 'Resolved')),
  location_in_house text not null default 'Kitchen',
  description text not null default '',
  infestation_signs jsonb not null default '[]'::jsonb,
  health_risks jsonb not null default '[]'::jsonb,
  property_risks jsonb not null default '[]'::jsonb,
  preventive_measures jsonb not null default '[]'::jsonb,
  image_url text default '',
  image_storage_path text default '',
  notes text default '',
  analysis_source text not null default 'gemini' check (analysis_source in ('gemini', 'demo')),
  identified_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pest_reports_user_id on public.pest_reports(user_id);
create index if not exists idx_pest_reports_status on public.pest_reports(status);
create index if not exists idx_pest_reports_risk on public.pest_reports(risk_level);

-- ------------------------------------------------------------------------------
-- 3. TREATMENT RECORDS TABLE
-- ------------------------------------------------------------------------------
create table if not exists public.treatment_records (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.pest_reports(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  cleaning_methods jsonb not null default '[]'::jsonb,
  safe_treatments jsonb not null default '[]'::jsonb,
  prevention_techniques jsonb not null default '[]'::jsonb,
  inspection_areas jsonb not null default '[]'::jsonb,
  child_pet_safety jsonb not null default '[]'::jsonb,
  when_to_call_professional text not null default '',
  safety_disclaimer text not null default 'Always follow product label directions. Never mix chemicals or pesticides. Consult qualified pest-control professionals for serious or persistent infestations.',
  created_at timestamptz not null default now()
);

create index if not exists idx_treatment_records_report_id on public.treatment_records(report_id);
create index if not exists idx_treatment_records_user_id on public.treatment_records(user_id);

-- ------------------------------------------------------------------------------
-- 4. PREVENTIVE TASKS TABLE
-- ------------------------------------------------------------------------------
create table if not exists public.preventive_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text default '',
  category text not null default 'General' check (category in ('Kitchen', 'Exterior', 'Sanitation', 'Storage', 'Plumbing', 'Inspection', 'General')),
  frequency text not null default 'Weekly' check (frequency in ('Daily', 'Weekly', 'Monthly')),
  due_date date not null default current_date,
  reminder_enabled boolean not null default true,
  reminder_time text default '09:00',
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_preventive_tasks_user_id on public.preventive_tasks(user_id);
create index if not exists idx_preventive_tasks_due_date on public.preventive_tasks(due_date);

-- ------------------------------------------------------------------------------
-- 5. PROFESSIONALS DIRECTORY TABLE (Demonstration listings)
-- ------------------------------------------------------------------------------
create table if not exists public.professionals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_name text not null,
  service_category text not null,
  specialties jsonb not null default '[]'::jsonb,
  contact_number text not null,
  email text default '',
  service_location text not null,
  rating numeric(2,1) not null default 0.0 check (rating >= 0 and rating <= 5),
  review_count integer not null default 0,
  experience_years integer not null default 0,
  verification_status text not null default 'Demo Sample — Not Verified',
  is_demo boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 6. SERVICE ENQUIRIES TABLE
-- ------------------------------------------------------------------------------
create table if not exists public.service_enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  professional_id uuid references public.professionals(id) on delete set null,
  professional_name text not null,
  company_name text not null,
  service_type text not null,
  preferred_date date not null,
  preferred_time text default 'Morning (9 AM - 12 PM)',
  address text not null,
  contact_phone text not null,
  pest_issue text not null,
  status text not null default 'Pending (Demo)' check (status in ('Pending (Demo)', 'Submitted', 'Scheduled', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_service_enquiries_user_id on public.service_enquiries(user_id);

-- ------------------------------------------------------------------------------
-- TRIGGERS: Auto-update updated_at & auto-create profile on signup
-- ------------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_pest_reports_updated_at on public.pest_reports;
create trigger set_pest_reports_updated_at
  before update on public.pest_reports
  for each row execute function public.handle_updated_at();

drop trigger if exists set_preventive_tasks_updated_at on public.preventive_tasks;
create trigger set_preventive_tasks_updated_at
  before update on public.preventive_tasks
  for each row execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.pest_reports enable row level security;
alter table public.treatment_records enable row level security;
alter table public.preventive_tasks enable row level security;
alter table public.professionals enable row level security;
alter table public.service_enquiries enable row level security;

-- Profiles
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Pest reports
create policy "Users can view own pest reports" on public.pest_reports
  for select using (auth.uid() = user_id);
create policy "Users can insert own pest reports" on public.pest_reports
  for insert with check (auth.uid() = user_id);
create policy "Users can update own pest reports" on public.pest_reports
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own pest reports" on public.pest_reports
  for delete using (auth.uid() = user_id);

-- Treatment records
create policy "Users can view own treatments" on public.treatment_records
  for select using (auth.uid() = user_id);
create policy "Users can insert own treatments" on public.treatment_records
  for insert with check (auth.uid() = user_id);
create policy "Users can delete own treatments" on public.treatment_records
  for delete using (auth.uid() = user_id);

-- Preventive tasks
create policy "Users can view own tasks" on public.preventive_tasks
  for select using (auth.uid() = user_id);
create policy "Users can insert own tasks" on public.preventive_tasks
  for insert with check (auth.uid() = user_id);
create policy "Users can update own tasks" on public.preventive_tasks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own tasks" on public.preventive_tasks
  for delete using (auth.uid() = user_id);

-- Professionals (read-only public demo directory)
create policy "Anyone can view professionals directory" on public.professionals
  for select using (true);

-- Service enquiries
create policy "Users can view own enquiries" on public.service_enquiries
  for select using (auth.uid() = user_id);
create policy "Users can insert own enquiries" on public.service_enquiries
  for insert with check (auth.uid() = user_id);
create policy "Users can delete own enquiries" on public.service_enquiries
  for delete using (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKET: pest-images (Private per user folder)
-- ------------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('pest-images', 'pest-images', false)
on conflict (id) do nothing;

create policy "Users can upload own pest images" on storage.objects
  for insert with check (
    bucket_id = 'pest-images' and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can view own pest images" on storage.objects
  for select using (
    bucket_id = 'pest-images' and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete own pest images" on storage.objects
  for delete using (
    bucket_id = 'pest-images' and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ------------------------------------------------------------------------------
-- SEED DEMONSTRATION PROFESSIONALS (Clearly labelled non-verified samples)
-- ------------------------------------------------------------------------------
insert into public.professionals
  (name, company_name, service_category, specialties, contact_number, email, service_location, rating, review_count, experience_years, verification_status, is_demo)
values
  ('Arjun Kumar (Demo)', 'GreenShield Demo Services', 'General Pest Control', '["Cockroaches", "Ants", "Silverfish"]', '+91 90000 00101', 'demo-greenshield@example.com', 'Chennai & Suburbs', 4.8, 124, 9, 'Demo Sample — Not Verified', true),
  ('Meera Nair (Demo)', 'SafeHome Demo Solutions', 'Rodent Control', '["Mice", "Rats", "Exclusion Sealing"]', '+91 90000 00102', 'demo-safehome@example.com', 'Coimbatore Metro', 4.7, 89, 7, 'Demo Sample — Not Verified', true),
  ('Karthik Raja (Demo)', 'TimberGuard Demo Care', 'Termite Inspection', '["Termites", "Wood Borers", "Moisture Audits"]', '+91 90000 00103', 'demo-timberguard@example.com', 'Madurai District', 4.9, 152, 12, 'Demo Sample — Not Verified', true),
  ('Priya Menon (Demo)', 'EcoMist Demo Hygiene', 'Mosquito & Fly Control', '["Mosquitoes", "Drain Flies", "Fogging Alternatives"]', '+91 90000 00104', 'demo-ecomist@example.com', 'Bengaluru East', 4.6, 73, 6, 'Demo Sample — Not Verified', true),
  ('Suresh Babu (Demo)', 'RestAssured Demo Care', 'Bed Bug Treatment', '["Bed Bugs", "Steam Treatment", "Mattress Audits"]', '+91 90000 00105', 'demo-restassured@example.com', 'Trichy & Nearby', 4.5, 64, 8, 'Demo Sample — Not Verified', true),
  ('Divya Krishnan (Demo)', 'PureNest Demo IPM', 'Child & Pet Safe IPM', '["Eco-Friendly IPM", "Ants", "Spiders", "Preventive Audits"]', '+91 90000 00106', 'demo-purenest@example.com', 'Chennai South', 4.9, 118, 10, 'Demo Sample — Not Verified', true);
