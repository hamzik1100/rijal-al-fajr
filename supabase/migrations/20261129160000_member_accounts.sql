-- =============================================================================
-- Rijal Al-Fajr · 08 · Member accounts
-- =============================================================================

-- New profiles also record the age/guardian confirmation given at sign-up.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, locale, age_confirmed)
  values (
    new.id,
    left(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 120),
    case when new.raw_user_meta_data ->> 'locale' in ('ar', 'en') then new.raw_user_meta_data ->> 'locale' else 'ar' end,
    coalesce((new.raw_user_meta_data ->> 'age_confirmed')::boolean, false)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- A member can only *request* deletion of their own account: memberships,
-- interests and their volunteer profile are removed now; the auth user is
-- erased by an administrator job after 30 days (service role).
create or replace function public.request_account_deletion()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;

  delete from public.group_members where user_id = v_uid;
  delete from public.event_interests where user_id = v_uid;
  delete from public.volunteer_profiles where user_id = v_uid;
  delete from public.notifications where user_id = v_uid;

  update public.profiles
  set deleted_at = now(),
      full_name = null,
      display_name = null,
      phone = null,
      avatar_path = null,
      city_id = null,
      district_id = null,
      neighborhood_id = null,
      preferred_mosque_id = null
  where id = v_uid;
end;
$$;

revoke all on function public.request_account_deletion() from public, anon;
grant execute on function public.request_account_deletion() to authenticated;

-- Members cannot un-delete themselves or change the deletion timestamp.
create or replace function private.guard_profile_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.deleted_at is distinct from old.deleted_at and current_setting('role', true) = 'authenticated'
     and not (old.deleted_at is null and new.deleted_at is not null) then
    raise exception 'deleted_at cannot be changed' using errcode = '42501';
  end if;
  if new.id is distinct from old.id then
    raise exception 'id cannot be changed' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard
  before update on public.profiles
  for each row execute function private.guard_profile_update();
