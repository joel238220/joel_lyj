-- Joel's reverie: PUBLIC guestbook wall (optional)
-- Run once in your Supabase project's SQL Editor, after reviewing the public-posting risks.
-- Read and posting access are intentionally public and anonymous.
-- No update or delete access is granted to visitors. You moderate in Supabase.

create extension if not exists pgcrypto;

create table if not exists public.guest_notes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  message text not null default '',
  kind text not null default 'sticky' check (kind in ('sticky','pin')),
  stamp text not null default 'star' check (stamp in ('star','heart','music','coffee')),
  x numeric not null default 500 check (x between 35 and 2065),
  y numeric not null default 400 check (y between 35 and 1325),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- Dots may have no message; sticky notes still require text.
alter table public.guest_notes drop constraint if exists guest_notes_message_check;
alter table public.guest_notes drop constraint if exists guest_notes_message_or_pin_check;
alter table public.guest_notes add constraint guest_notes_message_or_pin_check
  check (char_length(btrim(message)) <= 320 and (kind = 'pin' or char_length(btrim(message)) >= 1));

create index if not exists guest_notes_created_at_idx
  on public.guest_notes (created_at desc);

alter table public.guest_notes enable row level security;

-- Idempotent setup for revisions to this starter schema.
drop policy if exists "Public can read visible guest notes" on public.guest_notes;
drop policy if exists "Public can add guest notes" on public.guest_notes;

create policy "Public can read visible guest notes"
  on public.guest_notes for select to anon, authenticated
  using (not is_hidden);

create policy "Public can add guest notes"
  on public.guest_notes for insert to anon, authenticated
  with check (not is_hidden);

-- Limit the browser to the exact columns it needs. Never put a secret/service-role
-- key in a GitHub Pages website: its entire source is public.
revoke all on public.guest_notes from public, anon, authenticated;
grant select(id,name,message,kind,stamp,x,y,created_at)
  on public.guest_notes to anon, authenticated;
grant insert(name,message,kind,stamp,x,y)
  on public.guest_notes to anon, authenticated;

-- Moderation example: in the SQL Editor, replace the example ID with an actual note ID.
-- update public.guest_notes set is_hidden = true
--   where id = '00000000-0000-0000-0000-000000000000';

-- This starter is deliberately open to anonymous posting, which can attract spam.
-- Add server-side rate limiting, CAPTCHA validation and moderation workflow
-- BEFORE sharing the guestbook widely. Never rely on client-only anti-spam.
