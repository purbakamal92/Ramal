-- Ramal — Supabase Database Schema
-- Run this in the Supabase SQL Editor after creating your project.

-- ─── Profiles ─────────────────────────────────────────────────────────────
create table public.profiles (
  id           uuid references auth.users on delete cascade primary key,
  name         text,
  username     text,
  bio          text,
  avatar_url   text,
  niche        text,
  plan         text default 'free',
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view and edit own profile"
  on public.profiles for all
  using (auth.uid() = id);

-- ─── Posts (published) ────────────────────────────────────────────────────
create table public.posts (
  id             uuid default gen_random_uuid() primary key,
  user_id        uuid references auth.users on delete cascade not null,
  caption        text,
  platforms      text[],
  status         text default 'draft',   -- draft | scheduled | published
  scheduled_at   timestamptz,
  published_at   timestamptz,
  media          jsonb,
  analytics      jsonb,
  boost          jsonb,
  created_at     timestamptz default now()
);

alter table public.posts enable row level security;

create policy "Users can manage own posts"
  on public.posts for all
  using (auth.uid() = user_id);

-- ─── Planner posts ────────────────────────────────────────────────────────
create table public.planner_posts (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references auth.users on delete cascade not null,
  title       text not null,
  caption     text,
  platforms   text[],
  date        date not null,
  time        text,
  status      text default 'scheduled',  -- scheduled | draft | published
  created_at  timestamptz default now()
);

alter table public.planner_posts enable row level security;

create policy "Users can manage own planner posts"
  on public.planner_posts for all
  using (auth.uid() = user_id);

-- ─── Social accounts ──────────────────────────────────────────────────────
create table public.social_accounts (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references auth.users on delete cascade not null,
  platform    text not null,
  handle      text not null,
  created_at  timestamptz default now(),
  constraint unique_user_platform unique (user_id, platform)
);

alter table public.social_accounts enable row level security;

create policy "Users can manage own social accounts"
  on public.social_accounts for all
  using (auth.uid() = user_id);

-- ─── Auto-create profile on signup ───────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, username)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    lower(regexp_replace(
      coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
      '[^a-z0-9]', '', 'g'
    ))
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
