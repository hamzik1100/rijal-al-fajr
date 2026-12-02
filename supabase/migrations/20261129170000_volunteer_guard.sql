-- =============================================================================
-- Rijal Al-Fajr · 09 · Volunteer profile guard
-- =============================================================================
-- Members may edit their own volunteer profile, but only coordinators decide
-- its status. Changing city keeps the status only for coordinators of both the
-- old and the new city; for the member it resets to 'new' (re-review).

create or replace function private.guard_volunteer_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('role', true) <> 'authenticated' then
    return new;
  end if;

  if new.user_id is distinct from old.user_id then
    raise exception 'user_id cannot be changed' using errcode = '42501';
  end if;

  if not (private.has_permission('volunteer.manage', old.city_id)
          and private.has_permission('volunteer.manage', new.city_id)) then
    if new.city_id is distinct from old.city_id then
      new.status := 'new';
    else
      new.status := old.status;
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger volunteer_profiles_guard
  before update on public.volunteer_profiles
  for each row execute function private.guard_volunteer_profile();
