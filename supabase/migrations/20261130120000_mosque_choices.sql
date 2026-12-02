-- =============================================================================
-- Rijal Al-Fajr · 11 · "Choose this mosque" without an account
-- =============================================================================
-- A visitor can tell a mosque "this is my mosque" with just a name and a phone
-- number, so its coordinators can welcome them. One choice per phone number:
-- choosing again moves the person to the new mosque. This records a preference
-- only — never prayer or attendance.

create table public.mosque_choices (
  id uuid primary key default gen_random_uuid(),
  mosque_id uuid not null references public.mosques (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null unique check (phone ~ '^\+?[0-9]{6,15}$'),
  locale text not null default 'ar' check (locale in ('ar', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.mosque_choices is
  'Visitors who chose a mosque (name + phone, no account). Visible only to staff responsible for that mosque.';
create index mosque_choices_mosque_idx on public.mosque_choices (mosque_id, created_at desc);

alter table public.mosque_choices enable row level security;
revoke all on public.mosque_choices from anon;
grant select, delete on public.mosque_choices to authenticated;

create policy "mosque_choices: staff read in scope" on public.mosque_choices for select to authenticated
  using (exists (
    select 1 from public.mosques m
    where m.id = mosque_id and private.has_permission('mosque.view_all', m.city_id, m.district_id, m.id)
  ));
create policy "mosque_choices: staff delete in scope" on public.mosque_choices for delete to authenticated
  using (exists (
    select 1 from public.mosques m
    where m.id = mosque_id and private.has_permission('mosque.update', m.city_id, m.district_id, m.id)
  ));

-- The only way in: rate-limited, published mosques only, phone normalised.
create or replace function public.choose_mosque(
  p_mosque uuid,
  p_full_name text,
  p_phone text,
  p_locale text default 'ar',
  p_client_key text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
  v_name text := trim(coalesce(p_full_name, ''));
begin
  -- "00…" international prefix → "+…"
  if v_phone like '00%' then
    v_phone := '+' || substr(v_phone, 3);
  end if;
  v_phone := left(v_phone, 1) || replace(substr(v_phone, 2), '+', '');

  if char_length(v_name) < 2 or char_length(v_name) > 120 or v_phone !~ '^\+?[0-9]{6,15}$' then
    raise exception 'invalid input' using errcode = '22023';
  end if;

  if not exists (
    select 1 from public.mosques
    where id = p_mosque and verification_status = 'verified' and is_published and deleted_at is null
  ) then
    raise exception 'mosque not available' using errcode = '22023';
  end if;

  if not private.hit_rate_limit('choice:phone', v_phone, 5, interval '1 hour')
     or not private.hit_rate_limit('choice:client', coalesce(p_client_key, 'anonymous'), 10, interval '1 hour') then
    raise exception 'rate limited' using errcode = 'P0429';
  end if;

  insert into public.mosque_choices (mosque_id, full_name, phone, locale)
  values (p_mosque, v_name, v_phone, case when p_locale in ('ar', 'en') then p_locale else 'ar' end)
  on conflict (phone) do update
    set mosque_id = excluded.mosque_id,
        full_name = excluded.full_name,
        locale = excluded.locale,
        updated_at = now();
end;
$$;

revoke all on function public.choose_mosque(uuid, text, text, text, text) from public;
grant execute on function public.choose_mosque(uuid, text, text, text, text) to anon, authenticated;

-- Public count per mosque (numbers only, no names).
create or replace function public.mosque_choice_count(p_mosque uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.mosque_choices c
  join public.mosques m on m.id = c.mosque_id
  where c.mosque_id = p_mosque and m.verification_status = 'verified' and m.is_published and m.deleted_at is null;
$$;
revoke all on function public.mosque_choice_count(uuid) from public;
grant execute on function public.mosque_choice_count(uuid) to anon, authenticated;
