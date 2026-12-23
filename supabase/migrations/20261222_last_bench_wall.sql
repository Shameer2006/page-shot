-- Last Bench Wall migration for Supabase / Postgres
-- Creates minimal profiles/matches if missing, plus board tables, indexes,
-- triggers, RLS policies, and private storage bucket policies.

create extension if not exists pgcrypto;

-- 1. Minimal profiles table (if not already present)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 3 and 16),
  ink text not null default '#2563EB',
  avatar jsonb default '{}'::jsonb,
  rank text not null default 'Cadet',
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists age_group text check (age_group in ('under13', '13_17', '18_plus')) default null;
alter table public.profiles
  add column if not exists board_banned boolean not null default false;
alter table public.profiles
  add column if not exists wall_ink_drops integer not null default 0;
alter table public.profiles
  add column if not exists wall_stickers text[] not null default '{}';

-- 2. Minimal verified matches table (if not already present)
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  verified boolean not null default false,
  kills_for smallint not null default 0,
  kills_against smallint not null default 0,
  pages_flipped integer not null default 0,
  bullets_fired integer not null default 0,
  best_streak integer not null default 0,
  weapon text not null default 'Pistol',
  created_at timestamptz not null default now()
);

-- 3. Admins table for /admin/wall moderation
create table if not exists public.wall_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 4. Board posts
create table if not exists public.board_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  match_id uuid references public.matches(id) on delete set null,
  image_path text null,
  caption_preset smallint not null check (caption_preset between 0 and 11),
  card jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'hidden')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  reaction_counts jsonb not null default '{}'::jsonb,
  is_weekly_topper boolean not null default false
);

-- 5. Board reactions (one changeable sticker per user per post)
create table if not exists public.board_reactions (
  post_id uuid not null references public.board_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  sticker text not null check (sticker in ('star', 'check', 'rematch', 'nice_aim')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 6. Board reports (one per user per post)
create table if not exists public.board_reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.board_posts(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('inappropriate', 'bullying', 'personal_info', 'spam', 'other')),
  created_at timestamptz not null default now(),
  unique (post_id, reporter_id)
);

-- 7. Server-side reward log (prevents double-granting)
create table if not exists public.wall_reward_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid references public.board_posts(id) on delete set null,
  reward_type text not null check (reward_type in ('daily_pin_ink', 'wall_star', 'weekly_topper')),
  reward_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_board_posts_status_created
  on public.board_posts (status, created_at desc);
create index if not exists idx_board_posts_user_id
  on public.board_posts (user_id);
create index if not exists idx_board_posts_expires_at
  on public.board_posts (expires_at);
create index if not exists idx_board_reactions_post_id
  on public.board_reactions (post_id);
create index if not exists idx_board_reports_post_id
  on public.board_reports (post_id);

-- Force client inserts on board_posts to always start as 'pending'
-- and never accept forged reaction_counts or weekly topper flags.
create or replace function public.enforce_board_post_insert()
returns trigger
language plpgsql
security definer
as $$
begin
  if auth.role() <> 'service_role' then
    new.status := 'pending';
    new.reaction_counts := '{}'::jsonb;
    new.is_weekly_topper := false;
    new.expires_at := now() + interval '7 days';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_board_post_insert on public.board_posts;
create trigger trg_enforce_board_post_insert
  before insert on public.board_posts
  for each row execute function public.enforce_board_post_insert();

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.matches enable row level security;
alter table public.wall_admins enable row level security;
alter table public.board_posts enable row level security;
alter table public.board_reactions enable row level security;
alter table public.board_reports enable row level security;
alter table public.wall_reward_events enable row level security;

-- PROFILES policies
drop policy if exists "profiles_select_self" on public.profiles;
create policy "profiles_select_self"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
  on public.profiles for insert
  with check (auth.uid() = id and board_banned = false);

drop policy if exists "profiles_update_self_safe" on public.profiles;
create policy "profiles_update_self_safe"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- MATCHES policies (read own matches only; verified matches created by server/service role)
drop policy if exists "matches_select_own" on public.matches;
create policy "matches_select_own"
  on public.matches for select
  using (auth.uid() = user_id);

-- BOARD_POSTS policies
drop policy if exists "board_posts_select_visible_or_own" on public.board_posts;
create policy "board_posts_select_visible_or_own"
  on public.board_posts for select
  to authenticated
  using (
    user_id = auth.uid()
    or (
      status = 'approved'
      and expires_at > now()
      and not exists (
        select 1 from public.board_reports r
        where r.post_id = board_posts.id
          and r.reporter_id = auth.uid()
      )
    )
  );

drop policy if exists "board_posts_insert_own" on public.board_posts;
create policy "board_posts_insert_own"
  on public.board_posts for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.board_banned = false
        and p.age_group is not null
        and p.age_group <> 'under13'
    )
  );

drop policy if exists "board_posts_delete_own" on public.board_posts;
create policy "board_posts_delete_own"
  on public.board_posts for delete
  to authenticated
  using (user_id = auth.uid());

-- No UPDATE policy for authenticated users: only service_role may update status / reaction_counts.

-- BOARD_REACTIONS policies
drop policy if exists "board_reactions_select_visible" on public.board_reactions;
create policy "board_reactions_select_visible"
  on public.board_reactions for select
  to authenticated
  using (
    exists (
      select 1 from public.board_posts p
      where p.id = board_reactions.post_id
        and (
          p.user_id = auth.uid()
          or (p.status = 'approved' and p.expires_at > now())
        )
    )
  );

drop policy if exists "board_reactions_insert_own" on public.board_reactions;
create policy "board_reactions_insert_own"
  on public.board_reactions for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "board_reactions_update_own" on public.board_reactions;
create policy "board_reactions_update_own"
  on public.board_reactions for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "board_reactions_delete_own" on public.board_reactions;
create policy "board_reactions_delete_own"
  on public.board_reactions for delete
  to authenticated
  using (user_id = auth.uid());

-- BOARD_REPORTS policies (insert own only; no SELECT except service_role)
drop policy if exists "board_reports_insert_own" on public.board_reports;
create policy "board_reports_insert_own"
  on public.board_reports for insert
  to authenticated
  with check (reporter_id = auth.uid());

-- WALL_REWARD_EVENTS (read own only; inserts by service_role only)
drop policy if exists "wall_reward_events_select_own" on public.wall_reward_events;
create policy "wall_reward_events_select_own"
  on public.wall_reward_events for select
  to authenticated
  using (user_id = auth.uid());

-- Private storage bucket for board photos (max 300 KB, JPEG only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('board-photos', 'board-photos', false, 307200, array['image/jpeg'])
on conflict (id) do update
set public = false,
    file_size_limit = 307200,
    allowed_mime_types = array['image/jpeg'];

-- Storage policies: users may upload/delete strictly under their own {user_id}/ folder.
-- Viewers never read directly; they receive short-lived signed URLs from server functions.
drop policy if exists "board_photos_insert_own_folder" on storage.objects;
create policy "board_photos_insert_own_folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'board-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "board_photos_select_visible_or_own" on storage.objects;
create policy "board_photos_select_visible_or_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'board-photos'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1 from public.board_posts p
        where p.image_path = storage.objects.name
          and p.status = 'approved'
          and p.expires_at > now()
      )
    )
  );

drop policy if exists "board_photos_delete_own_folder" on storage.objects;
create policy "board_photos_delete_own_folder"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'board-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
