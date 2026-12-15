-- V13: browser-owned guestbook objects. Run once in Supabase SQL Editor.
-- Existing notes are untouched. Public SELECT / INSERT remain compatible.
-- No visitor receives general UPDATE/DELETE access.
begin;

alter table public.guest_notes add column if not exists owner_token_hash bytea;

-- Ensure the ownership digest and moderation fields are not exposed by the REST API.
revoke all on table public.guest_notes from public, anon, authenticated;
revoke select (owner_token_hash, is_hidden) on table public.guest_notes from public, anon, authenticated;
revoke insert (id, owner_token_hash, is_hidden, created_at) on table public.guest_notes from public, anon, authenticated;
revoke update (id, name, message, kind, stamp, x, y, is_hidden, created_at, owner_token_hash)
  on table public.guest_notes from public, anon, authenticated;
grant select (id,name,message,kind,stamp,x,y,created_at)
  on table public.guest_notes to anon, authenticated;
grant insert (name,message,kind,stamp,x,y)
  on table public.guest_notes to anon, authenticated;

alter table public.guest_notes enable row level security;

-- A 256-bit random per-object key stays in the creator's browser.
-- Only its SHA-256 digest is stored in the database. All changes require that key.
-- This narrow RPC deliberately runs as the table owner, with no dynamic SQL
-- and an empty search_path. It returns a boolean, never the key or digest.
create or replace function public.guestbook_owned_write(
  p_action text,
  p_id uuid default null,
  p_token text default null,
  p_name text default null,
  p_message text default null,
  p_kind text default null,
  p_stamp text default null,
  p_x numeric default null,
  p_y numeric default null
) returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_hash bytea;
begin
  if p_action = 'ready' then return true; end if;
  if p_action is null or p_action not in ('create','edit','delete')
     or p_id is null or p_token is null or p_token !~ '^[0-9a-f]{64}$'
  then return false; end if;

  v_hash := pg_catalog.sha256(pg_catalog.convert_to(p_token, 'UTF8'));

  if p_action = 'delete' then
    delete from public.guest_notes
      where id = p_id and owner_token_hash = v_hash;
    return found;
  end if;

  if p_name is null or pg_catalog.char_length(pg_catalog.btrim(p_name)) not between 1 and 40
     or p_message is null or pg_catalog.char_length(pg_catalog.btrim(p_message)) > 320
     or p_kind is null or p_kind not in ('sticky','pin')
     or (p_kind = 'sticky' and pg_catalog.char_length(pg_catalog.btrim(p_message)) = 0)
     or p_stamp is null or p_stamp not in ('star','heart','music','coffee')
     or p_x is null or p_x not between 35 and 2065
     or p_y is null or p_y not between 35 and 1325
  then return false; end if;

  if p_action = 'create' then
    -- Reusing the same UUID/key safely retries a lost network response.
    -- A different key, or any legacy row with no key, can never be claimed.
    insert into public.guest_notes as existing
      (id,name,message,kind,stamp,x,y,owner_token_hash)
    values (p_id,p_name,p_message,p_kind,p_stamp,p_x,p_y,v_hash)
    on conflict (id) do update set
      name=excluded.name, message=excluded.message, kind=excluded.kind,
      stamp=excluded.stamp, x=excluded.x, y=excluded.y
    where existing.owner_token_hash = v_hash and not existing.is_hidden;
    return found;
  end if;

  update public.guest_notes
    set name=p_name, message=p_message, kind=p_kind, stamp=p_stamp,
        x=p_x, y=p_y
    where id=p_id and owner_token_hash=v_hash and not is_hidden;
  return found;
end;
$function$;

revoke all on function public.guestbook_owned_write(text,uuid,text,text,text,text,text,numeric,numeric)
  from public, anon, authenticated;
grant execute on function public.guestbook_owned_write(text,uuid,text,text,text,text,text,numeric,numeric)
  to anon, authenticated;

notify pgrst, 'reload schema';
commit;

-- In SQL Editor, optionally verify installation without posting a public object:
-- select public.guestbook_owned_write('ready') as ownership_ready;
-- Expected: true.
-- Earlier notes have NULL owner_token_hash and remain readable/moderated by Joel.
