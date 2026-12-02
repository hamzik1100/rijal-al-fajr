-- =============================================================================
-- RLS & business-rule smoke tests. Runs inside a transaction that is ALWAYS
-- rolled back, so it is safe against any database:
--   supabase db query --remote --yes -f supabase/tests/rls_smoke.sql
-- Output: one row per check with ok = true/false.
-- =============================================================================
begin;

create temp table t_results (n serial, check_name text, ok boolean, detail text);

-- Act as a user (or anon when uid is null) for the following statements.
create or replace function pg_temp.act_as(p_uid uuid) returns void language plpgsql as $$
begin
  if p_uid is null then
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    execute 'set local role anon';
  else
    perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';
  end if;
end $$;

create or replace function pg_temp.record(p_name text, p_ok boolean, p_detail text default null) returns void
language plpgsql as $$
begin
  execute 'reset role';
  insert into t_results (check_name, ok, detail) values (p_name, coalesce(p_ok, false), p_detail);
end $$;

-- ---------------------------------------------------------------- fixtures (as postgres)
insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('00000000-0000-0000-0000-00000000000a', 'cityadmin-hargeisa@test.invalid', '{"full_name":"A"}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-00000000000b', 'cityadmin-burco@test.invalid', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-00000000000c', 'member@test.invalid', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-00000000000d', 'manager@test.invalid', '{}', 'authenticated', 'authenticated');

insert into public.user_roles (user_id, role, city_id)
select '00000000-0000-0000-0000-00000000000a', 'city_admin', id from public.cities where slug = 'hargeisa';
insert into public.user_roles (user_id, role, city_id)
select '00000000-0000-0000-0000-00000000000b', 'city_admin', id from public.cities where slug = 'burco';

-- ---------------------------------------------------------------- checks
do $$
declare
  v_hargeisa uuid := (select id from public.cities where slug = 'hargeisa');
  v_district uuid;
  v_hood uuid;
  v_mosque uuid;
  v_open_group uuid;
  v_approval_group uuid;
  v_n integer;
  v_text text;
  v_ok boolean;
begin
  perform pg_temp.record('profile auto-created for new auth user',
    exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-00000000000a' and full_name = 'A'));

  -- City admin (Hargeisa) creates geography + a mosque
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  insert into public.districts (city_id, slug, name) values (v_hargeisa, 'test-district', '{"en":"Test"}') returning id into v_district;
  insert into public.neighborhoods (district_id, city_id, slug, name) values (v_district, v_hargeisa, 'test-hood', '{"en":"Hood"}') returning id into v_hood;
  insert into public.mosques (slug, name, city_id, district_id, neighborhood_id, location, contact_phone, contact_public)
  values ('test-mosque', '{"en":"Test Mosque"}', v_hargeisa, v_district, v_hood,
          extensions.st_setsrid(extensions.st_makepoint(44.07, 9.56), 4326)::extensions.geography, '+000', false)
  returning id into v_mosque;
  perform pg_temp.record('city admin can create district, neighbourhood and mosque in own city', v_mosque is not null);

  -- Not yet verified → invisible to the public
  perform pg_temp.act_as(null);
  select count(*) into v_n from public.public_mosques where id = v_mosque;
  perform pg_temp.record('unverified mosque hidden from public view', v_n = 0);

  -- Burco admin cannot touch a Hargeisa mosque
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
  update public.mosques set name = '{"en":"Hacked"}' where id = v_mosque;
  get diagnostics v_n = row_count;
  perform pg_temp.record('other-city admin cannot update the mosque', v_n = 0);
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
  select count(*) into v_n from public.mosques where id = v_mosque;
  perform pg_temp.record('other-city admin cannot even see the unpublished mosque', v_n = 0);

  -- Assign a mosque manager (as Hargeisa admin) and test the publication guard
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  insert into public.user_roles (user_id, role, city_id, mosque_id)
  values ('00000000-0000-0000-0000-00000000000d', 'mosque_manager', v_hargeisa, v_mosque);
  perform pg_temp.record('city admin can assign mosque manager in own city', true);

  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000d');
  begin
    update public.mosques set verification_status = 'verified', is_published = true where id = v_mosque;
    v_ok := false;
  exception when insufficient_privilege then v_ok := true;
  end;
  perform pg_temp.record('mosque manager cannot verify or publish own mosque', v_ok);

  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000d');
  update public.mosques set verification_status = 'pending' where id = v_mosque;
  get diagnostics v_n = row_count;
  perform pg_temp.record('mosque manager can submit mosque for review', v_n = 1);

  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  update public.mosques set verification_status = 'verified', is_published = true where id = v_mosque;
  get diagnostics v_n = row_count;
  perform pg_temp.record('city admin can verify and publish', v_n = 1);

  perform pg_temp.act_as(null);
  select contact_phone into v_text from public.public_mosques where id = v_mosque;
  select count(*) into v_n from public.public_mosques where id = v_mosque;
  perform pg_temp.record('published mosque visible to public', v_n = 1);
  perform pg_temp.record('non-public contact phone is hidden', v_text is null);
  perform pg_temp.act_as(null); -- record() resets the role
  select count(*) into v_n from public.mosques;
  perform pg_temp.record('anon cannot read the mosques table directly', v_n = 0);
  perform pg_temp.act_as(null);
  select count(*) into v_n from public.nearby_mosques(9.5601, 44.0701, 3000, 10) where id = v_mosque;
  perform pg_temp.record('nearby_mosques finds the published mosque', v_n = 1);

  -- Privilege escalation attempts
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  begin
    insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-00000000000c', 'super_admin');
    v_ok := false;
  exception when insufficient_privilege then v_ok := true;
  end;
  perform pg_temp.record('member cannot grant themselves super_admin', v_ok);

  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  begin
    insert into public.user_roles (user_id, role, city_id) values ('00000000-0000-0000-0000-00000000000c', 'city_admin', v_hargeisa);
    v_ok := false;
  exception when insufficient_privilege then v_ok := true;
  end;
  perform pg_temp.record('city admin cannot create another city admin', v_ok);

  -- Admins cannot change a member's chosen mosque
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  update public.profiles set preferred_mosque_id = v_mosque where id = '00000000-0000-0000-0000-00000000000c';
  get diagnostics v_n = row_count;
  perform pg_temp.record('admin cannot set a member''s mosque', v_n = 0);

  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  update public.profiles set preferred_mosque_id = v_mosque where id = '00000000-0000-0000-0000-00000000000c';
  get diagnostics v_n = row_count;
  perform pg_temp.record('member can choose their own mosque', v_n = 1);

  -- Groups: joining is voluntary and roles cannot be self-assigned
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  insert into public.community_groups (slug, name, city_id, district_id, neighborhood_id, mosque_id, join_policy)
  values ('test-open', '{"en":"Open"}', v_hargeisa, v_district, v_hood, v_mosque, 'open') returning id into v_open_group;
  insert into public.community_groups (slug, name, city_id, district_id, neighborhood_id, mosque_id, join_policy)
  values ('test-approval', '{"en":"Approval"}', v_hargeisa, v_district, v_hood, v_mosque, 'approval') returning id into v_approval_group;

  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  insert into public.group_members (group_id, user_id, role, status) values (v_open_group, '00000000-0000-0000-0000-00000000000c', 'coordinator', 'active');
  insert into public.group_members (group_id, user_id) values (v_approval_group, '00000000-0000-0000-0000-00000000000c');
  perform pg_temp.record('member joins open group as plain member',
    (select role = 'member' and status = 'active' from public.group_members where group_id = v_open_group and user_id = '00000000-0000-0000-0000-00000000000c'));
  perform pg_temp.record('approval group join starts pending',
    (select status = 'pending' from public.group_members where group_id = v_approval_group and user_id = '00000000-0000-0000-0000-00000000000c'));

  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000d');
  select count(*) into v_n from public.group_members where group_id = v_open_group;
  perform pg_temp.record('group member list is not visible to unrelated users', v_n = 0);

  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  delete from public.group_members where group_id = v_open_group and user_id = '00000000-0000-0000-0000-00000000000c';
  get diagnostics v_n = row_count;
  perform pg_temp.record('member can leave a group', v_n = 1);

  -- Audit log is append-only
  perform pg_temp.act_as(null);
  execute 'reset role';
  select count(*) into v_n from public.audit_logs where table_name = 'mosques' and record_id = v_mosque::text;
  perform pg_temp.record('mosque changes were written to the audit log', v_n >= 3);
  begin
    update public.audit_logs set action = 'DELETE' where record_id = v_mosque::text;
    v_ok := false;
  exception when insufficient_privilege then v_ok := true;
  end;
  perform pg_temp.record('audit log cannot be modified (even by owner)', v_ok);

  -- Contact form rate limit (3 per email per hour)
  perform pg_temp.act_as(null);
  perform public.submit_contact_message('Test', 'rate@test.invalid', 'general', 'Hello there, testing.', 'en', null, null, 'k1');
  perform public.submit_contact_message('Test', 'rate@test.invalid', 'general', 'Hello there, testing.', 'en', null, null, 'k1');
  perform public.submit_contact_message('Test', 'rate@test.invalid', 'general', 'Hello there, testing.', 'en', null, null, 'k1');
  begin
    perform public.submit_contact_message('Test', 'rate@test.invalid', 'general', 'Hello there, testing.', 'en', null, null, 'k1');
    v_ok := false;
  exception when sqlstate 'P0429' then v_ok := true;
  end;
  perform pg_temp.record('contact form is rate limited', v_ok);
  perform pg_temp.act_as(null);
  select count(*) into v_n from public.contact_messages;
  perform pg_temp.record('anon cannot read contact messages', v_n = 0);

  -- Stats are staff-only
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  begin
    perform public.admin_overview_stats(v_hargeisa);
    v_ok := false;
  exception when insufficient_privilege then v_ok := true;
  end;
  perform pg_temp.record('members cannot read admin statistics', v_ok);

  -- Volunteers: members manage their own profile, but not its status
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  insert into public.volunteer_profiles (user_id, city_id, availability)
  values ('00000000-0000-0000-0000-00000000000c', v_hargeisa, array['early_morning']);
  update public.volunteer_profiles set status = 'active', skills_note = 'cooking'
  where user_id = '00000000-0000-0000-0000-00000000000c';
  select status::text into v_text from public.volunteer_profiles where user_id = '00000000-0000-0000-0000-00000000000c';
  perform pg_temp.record('member cannot approve their own volunteer profile', v_text = 'new', v_text);

  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000d');
  select count(*) into v_n from public.volunteer_profiles;
  perform pg_temp.record('volunteer profiles are hidden from other members', v_n = 0);

  -- Account deletion wipes personal data
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  perform public.request_account_deletion();
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  select count(*) into v_n from public.profiles
  where id = '00000000-0000-0000-0000-00000000000c' and deleted_at is not null and full_name is null and preferred_mosque_id is null;
  perform pg_temp.record('account deletion clears the profile', v_n = 1);
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  select count(*) into v_n from public.volunteer_profiles where user_id = '00000000-0000-0000-0000-00000000000c';
  perform pg_temp.record('account deletion removes the volunteer profile', v_n = 0);
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
  begin
    update public.profiles set deleted_at = null where id = '00000000-0000-0000-0000-00000000000c';
    v_ok := false;
  exception when insufficient_privilege then v_ok := true;
  end;
  perform pg_temp.record('member cannot undo deletion', v_ok);

  -- Mosques without a confirmed district (migration 10)
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  insert into public.mosques (slug, name, city_id, location)
  values ('test-no-district', '{"ar":"اختبار","en":"No district"}', v_hargeisa,
          extensions.st_setsrid(extensions.st_makepoint(44.06, 9.55), 4326)::extensions.geography)
  returning id into v_mosque;
  update public.mosques set verification_status = 'verified' where id = v_mosque;
  update public.mosques set is_published = true where id = v_mosque;
  perform pg_temp.record('city admin can add, verify and publish a mosque without a district', v_mosque is not null);
  perform pg_temp.act_as(null);
  select count(*) into v_n from public.public_mosques where id = v_mosque and district_name is null;
  perform pg_temp.record('mosque without a district is visible publicly', v_n = 1);
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
  update public.mosques set capacity = 10 where id = v_mosque;
  get diagnostics v_n = row_count;
  perform pg_temp.record('other-city admin cannot edit a district-less mosque', v_n = 0);

  -- "Choose this mosque" with name + phone (migration 11)
  perform pg_temp.act_as(null);
  perform public.choose_mosque(v_mosque, 'Visitor One', '063 400 0001', 'ar', 'test-client');
  perform public.choose_mosque(v_mosque, 'Visitor One', '+252-63-400-0001', 'ar', 'test-client');
  perform pg_temp.act_as(null);
  begin
    select count(*) into v_n from public.mosque_choices;
    v_ok := false;
  exception when insufficient_privilege then v_ok := true;
  end;
  perform pg_temp.record('anon cannot read mosque choices', v_ok);
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  select count(*) into v_n from public.mosque_choices where mosque_id = v_mosque;
  perform pg_temp.record('city admin sees choices for own mosque (2 distinct numbers)', v_n = 2, v_n::text);
  perform pg_temp.act_as(null);
  perform public.choose_mosque(v_mosque, 'Visitor One', '0634000001', 'ar', 'test-client');
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  select count(*) into v_n from public.mosque_choices where mosque_id = v_mosque;
  perform pg_temp.record('same phone chooses again: no duplicate', v_n = 2, v_n::text);
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
  select count(*) into v_n from public.mosque_choices;
  perform pg_temp.record('other-city admin cannot see choices', v_n = 0);
  perform pg_temp.act_as(null);
  begin
    perform public.choose_mosque(v_mosque, 'X', '12', 'ar', 'test-client');
    v_ok := false;
  exception when sqlstate '22023' then v_ok := true;
  end;
  perform pg_temp.record('invalid name/phone rejected', v_ok);
  perform pg_temp.act_as(null);
  begin
    insert into public.mosque_choices (mosque_id, full_name, phone) values (v_mosque, 'Direct', '0630000000');
    v_ok := false;
  exception when insufficient_privilege then v_ok := true;
  end;
  perform pg_temp.record('anon cannot insert choices directly', v_ok);

  -- Mosques without a map pin (migration 13): listed, never on the map
  perform pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
  insert into public.mosques (slug, name, city_id) values ('test-unpinned', '{"ar":"بلا موقع","en":"Unpinned"}', v_hargeisa)
  returning id into v_mosque;
  update public.mosques set verification_status = 'verified' where id = v_mosque;
  update public.mosques set is_published = true where id = v_mosque;
  perform pg_temp.act_as(null);
  select count(*) into v_n from public.public_mosques where id = v_mosque and lat is null;
  perform pg_temp.record('unpinned mosque is listed publicly', v_n = 1);
  perform pg_temp.act_as(null);
  select count(*) into v_n
  from jsonb_array_elements(public.mosques_geojson() -> 'features') f
  where f -> 'properties' ->> 'slug' = 'test-unpinned' or f -> 'geometry' = 'null'::jsonb;
  perform pg_temp.record('map data never contains unpinned mosques', v_n = 0);
end $$;

reset role;
select n, ok, check_name, detail from t_results order by n;

rollback;
