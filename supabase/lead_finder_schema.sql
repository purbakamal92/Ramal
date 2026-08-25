-- Ramal — Lead Finder schema (optional)
-- Run this once in the Supabase SQL Editor if you want scripts/lead-finder
-- to write results into your project instead of (or in addition to) CSV.
-- Not required to use the script — it works with CSV output alone.

create table public.leads (
  id             uuid default gen_random_uuid() primary key,
  company        text,
  domain         text,
  first_name     text,
  last_name      text,
  position       text,
  email          text not null unique,
  linkedin_url   text,
  confidence     int,
  source_segment text,
  source_query   text,
  status         text default 'new',  -- new | contacted | replied | unsubscribed | bounced
  created_at     timestamptz default now()
);

alter table public.leads enable row level security;

-- Internal growth-tool table: any authenticated user of this Ramal instance
-- (i.e. your own team) can view/manage leads. The script itself writes with
-- the service role key and bypasses RLS entirely. Tighten this policy
-- (e.g. to a specific role/user) if Ramal ever has external users.
create policy "Authenticated users can manage leads"
  on public.leads for all
  using (auth.role() = 'authenticated');
