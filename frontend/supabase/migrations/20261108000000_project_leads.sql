-- Project enquiries submitted through the website's single brief form.
--
-- Writes only happen from the server route /api/leads using the service-role
-- key. Row Level Security is enabled with no anon/authenticated policies, so
-- public visitors can never select, update or delete leads. The service role
-- bypasses RLS and is the only path that can read them (for example to email
-- the founders or review enquiries in the Supabase dashboard).

create table if not exists public.project_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  phone text check (char_length(phone) <= 40),
  business_name text check (char_length(business_name) <= 150),
  project_type text check (char_length(project_type) <= 100),
  budget text check (char_length(budget) <= 100),
  timeline text check (char_length(timeline) <= 100),
  project_description text check (char_length(project_description) <= 5000),
  created_at timestamptz not null default now()
);

create index if not exists project_leads_created_at_idx
  on public.project_leads (created_at desc);

alter table public.project_leads enable row level security;

-- No policies on purpose: anon and authenticated roles are denied by default.
-- Table privileges are also removed so PostgREST cannot even attempt a query.
revoke all on table public.project_leads from anon, authenticated;
grant all on table public.project_leads to service_role;
