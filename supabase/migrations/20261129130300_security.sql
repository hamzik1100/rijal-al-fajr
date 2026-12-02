-- =============================================================================
-- Rijal Al-Fajr · 04 · Authorization helpers and row-level security
-- =============================================================================
-- Model: a permission (e.g. 'mosque.verify') is granted to roles in
-- role_permissions. A user holds roles in user_roles, each bound to a scope
-- (city / district / mosque / group, or platform-wide). A check passes when one
-- of the user's roles grants the permission AND its scope covers the record.
-- super_admin passes every check. user_permissions can revoke.

-- -----------------------------------------------------------------------------
-- Helpers (SECURITY DEFINER so policies can read user_roles without recursion)
-- -----------------------------------------------------------------------------
create or replace function private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = 'super_admin'
  );
$$;

create or replace function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.user_roles where user_id = (select auth.uid()));
$$;

create or replace function private.has_permission(
  p_permission text,
  p_city uuid default null,
  p_district uuid default null,
  p_mosque uuid default null,
  p_group uuid default null
)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    return false;
  end if;

  if exists (select 1 from public.user_roles where user_id = v_uid and role = 'super_admin') then
    return true;
  end if;

  -- Explicit revocation wins.
  if exists (
    select 1 from public.user_permissions up
    where up.user_id = v_uid and up.permission = p_permission and not up.granted
      and (up.city_id is null or up.city_id = p_city)
  ) then
    return false;
  end if;

  return exists (
    select 1
    from public.user_roles r
    join public.role_permissions rp on rp.role = r.role and rp.permission = p_permission
    where r.user_id = v_uid
      and (
        -- platform-wide role (content_editor with no city)
        (r.city_id is null and r.district_id is null and r.mosque_id is null and r.group_id is null)
        or (r.city_id is not null and r.district_id is null and r.city_id = p_city)
        or (r.district_id is not null and r.district_id = p_district)
        or (r.mosque_id is not null and r.mosque_id = p_mosque)
        or (r.group_id is not null and r.group_id = p_group)
      )
  )
  or exists (
    select 1 from public.user_permissions up
    where up.user_id = v_uid and up.permission = p_permission and up.granted
      and (up.city_id is null or up.city_id = p_city)
  );
end;
$$;

create or replace function private.group_city(p_group uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select city_id from public.community_groups where id = p_group;
$$;

create or replace function private.is_group_member(p_group uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group and user_id = (select auth.uid()) and status = 'active'
  );
$$;

create or replace function private.is_group_coordinator(p_group uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group and user_id = (select auth.uid()) and role = 'coordinator' and status = 'active'
  );
$$;

-- Can the current user manage this group? (coordinator, community coordinator, or area admin)
create or replace function private.can_manage_group(p_group uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_group_coordinator(p_group)
    or exists (
      select 1 from public.community_groups g
      where g.id = p_group
        and private.has_permission('group.manage', g.city_id, g.district_id, g.mosque_id, g.id)
    );
$$;

-- Who may assign which role: super admins anything; city admins non-admin roles in their city.
create or replace function private.can_assign_role(p_role public.app_role, p_city uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_super_admin()
    or (
      p_role not in ('super_admin', 'city_admin')
      and p_city is not null
      and private.has_permission('role.manage', p_city)
    );
$$;

revoke all on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Enable RLS everywhere
-- -----------------------------------------------------------------------------
alter table public.countries enable row level security;
alter table public.cities enable row level security;
alter table public.districts enable row level security;
alter table public.neighborhoods enable row level security;
alter table public.profiles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_permissions enable row level security;
alter table public.mosques enable row level security;
alter table public.mosque_images enable row level security;
alter table public.mosque_verification_requests enable row level security;
alter table public.community_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.story_categories enable row level security;
alter table public.fajr_stories enable row level security;
alter table public.story_images enable row level security;
alter table public.event_categories enable row level security;
alter table public.events enable row level security;
alter table public.event_interests enable row level security;
alter table public.announcements enable row level security;
alter table public.volunteer_skills enable row level security;
alter table public.volunteer_profiles enable row level security;
alter table public.volunteer_profile_skills enable row level security;
alter table public.volunteer_activities enable row level security;
alter table public.volunteer_assignments enable row level security;
alter table public.contact_messages enable row level security;
alter table public.notifications enable row level security;
alter table public.media enable row level security;
alter table public.translations enable row level security;
alter table public.platform_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.rate_limits enable row level security;

-- -----------------------------------------------------------------------------
-- Geography — public read, scoped admin write
-- -----------------------------------------------------------------------------
create policy "countries: public read" on public.countries for select to anon, authenticated using (true);
create policy "countries: super admin write" on public.countries for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy "cities: read active or managed" on public.cities for select to anon, authenticated
  using (is_active or private.has_permission('city.manage', id));
create policy "cities: super admin insert" on public.cities for insert to authenticated
  with check (private.is_super_admin());
create policy "cities: city admin update" on public.cities for update to authenticated
  using (private.has_permission('city.manage', id)) with check (private.has_permission('city.manage', id));
create policy "cities: super admin delete" on public.cities for delete to authenticated
  using (private.is_super_admin());

create policy "districts: public read" on public.districts for select to anon, authenticated using (true);
create policy "districts: geo admins insert" on public.districts for insert to authenticated
  with check (private.has_permission('geo.manage', city_id));
create policy "districts: geo admins update" on public.districts for update to authenticated
  using (private.has_permission('geo.manage', city_id)) with check (private.has_permission('geo.manage', city_id));
create policy "districts: geo admins delete" on public.districts for delete to authenticated
  using (private.has_permission('geo.manage', city_id));

create policy "neighborhoods: public read" on public.neighborhoods for select to anon, authenticated using (true);
create policy "neighborhoods: geo admins insert" on public.neighborhoods for insert to authenticated
  with check (private.has_permission('geo.manage', city_id, district_id));
create policy "neighborhoods: geo admins update" on public.neighborhoods for update to authenticated
  using (private.has_permission('geo.manage', city_id, district_id))
  with check (private.has_permission('geo.manage', city_id, district_id));
create policy "neighborhoods: geo admins delete" on public.neighborhoods for delete to authenticated
  using (private.has_permission('geo.manage', city_id, district_id));

-- -----------------------------------------------------------------------------
-- Profiles — the user owns their profile. Staff may read members of their city.
-- No admin update policy: admins cannot change a member's chosen mosque.
-- -----------------------------------------------------------------------------
create policy "profiles: read own" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "profiles: staff read in scope" on public.profiles for select to authenticated
  using (city_id is not null and private.has_permission('member.view', city_id));
create policy "profiles: update own" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Roles & permissions
-- -----------------------------------------------------------------------------
create policy "role_permissions: authenticated read" on public.role_permissions for select to authenticated using (true);
create policy "role_permissions: super admin write" on public.role_permissions for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy "user_roles: read own" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));
create policy "user_roles: managers read in scope" on public.user_roles for select to authenticated
  using (private.is_super_admin() or (city_id is not null and private.has_permission('role.manage', city_id)));
create policy "user_roles: assign" on public.user_roles for insert to authenticated
  with check (private.can_assign_role(role, city_id) and user_id <> (select auth.uid()));
create policy "user_roles: revoke" on public.user_roles for delete to authenticated
  using (private.can_assign_role(role, city_id));

create policy "user_permissions: read own" on public.user_permissions for select to authenticated
  using (user_id = (select auth.uid()) or private.is_super_admin());
create policy "user_permissions: super admin write" on public.user_permissions for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

-- -----------------------------------------------------------------------------
-- Mosques — the public reads through public.public_mosques (see 05), which
-- exposes only verified + published rows and hides non-public contacts.
-- -----------------------------------------------------------------------------
create policy "mosques: staff read in scope" on public.mosques for select to authenticated
  using (private.has_permission('mosque.view_all', city_id, district_id, id));
create policy "mosques: create in scope" on public.mosques for insert to authenticated
  with check (
    private.has_permission('mosque.create', city_id, district_id)
    and verification_status in ('draft', 'pending')
    and not is_published
  );
create policy "mosques: update in scope" on public.mosques for update to authenticated
  using (private.has_permission('mosque.update', city_id, district_id, id))
  with check (private.has_permission('mosque.update', city_id, district_id, id));
create policy "mosques: super admin delete" on public.mosques for delete to authenticated
  using (private.is_super_admin());

create policy "mosque_images: public read for published mosques" on public.mosque_images for select to anon, authenticated
  using (exists (
    select 1 from public.mosques m
    where m.id = mosque_id and m.verification_status = 'verified' and m.is_published and m.deleted_at is null
  ));
create policy "mosque_images: staff read" on public.mosque_images for select to authenticated
  using (exists (
    select 1 from public.mosques m
    where m.id = mosque_id and private.has_permission('mosque.view_all', m.city_id, m.district_id, m.id)
  ));
create policy "mosque_images: staff write" on public.mosque_images for all to authenticated
  using (exists (
    select 1 from public.mosques m
    where m.id = mosque_id and private.has_permission('mosque.update', m.city_id, m.district_id, m.id)
  ))
  with check (exists (
    select 1 from public.mosques m
    where m.id = mosque_id and private.has_permission('mosque.update', m.city_id, m.district_id, m.id)
  ));

create policy "verification: read in scope" on public.mosque_verification_requests for select to authenticated
  using (exists (
    select 1 from public.mosques m
    where m.id = mosque_id and private.has_permission('mosque.view_all', m.city_id, m.district_id, m.id)
  ));
create policy "verification: request" on public.mosque_verification_requests for insert to authenticated
  with check (
    requested_by = (select auth.uid()) and status = 'pending'
    and exists (
      select 1 from public.mosques m
      where m.id = mosque_id and private.has_permission('mosque.update', m.city_id, m.district_id, m.id)
    )
  );
create policy "verification: review" on public.mosque_verification_requests for update to authenticated
  using (exists (
    select 1 from public.mosques m
    where m.id = mosque_id and private.has_permission('mosque.verify', m.city_id)
  ))
  with check (exists (
    select 1 from public.mosques m
    where m.id = mosque_id and private.has_permission('mosque.verify', m.city_id)
  ));

-- -----------------------------------------------------------------------------
-- Community groups & membership
-- -----------------------------------------------------------------------------
create policy "groups: public read active" on public.community_groups for select to anon, authenticated
  using (status = 'active' and deleted_at is null);
create policy "groups: staff read in scope" on public.community_groups for select to authenticated
  using (private.has_permission('group.manage', city_id, district_id, mosque_id, id));
create policy "groups: create in scope" on public.community_groups for insert to authenticated
  with check (private.has_permission('group.manage', city_id, district_id, mosque_id));
create policy "groups: update by managers" on public.community_groups for update to authenticated
  using (private.can_manage_group(id)) with check (private.can_manage_group(id));

-- Members see their own membership; coordinators and scoped admins see the group's list.
create policy "group_members: read own" on public.group_members for select to authenticated
  using (user_id = (select auth.uid()));
create policy "group_members: managers read" on public.group_members for select to authenticated
  using (private.can_manage_group(group_id));
-- Joining is voluntary and only for yourself; status/role are set by trigger (see 05).
create policy "group_members: join self" on public.group_members for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "group_members: leave self or remove by managers" on public.group_members for delete to authenticated
  using (user_id = (select auth.uid()) or private.can_manage_group(group_id));
create policy "group_members: managers update" on public.group_members for update to authenticated
  using (private.can_manage_group(group_id)) with check (private.can_manage_group(group_id));

-- -----------------------------------------------------------------------------
-- Stories
-- -----------------------------------------------------------------------------
create policy "story_categories: public read" on public.story_categories for select to anon, authenticated using (true);
create policy "story_categories: editors write" on public.story_categories for all to authenticated
  using (private.has_permission('story.manage')) with check (private.has_permission('story.manage'));

create policy "stories: public read published" on public.fajr_stories for select to anon, authenticated
  using (status = 'published' and published_at <= now() and deleted_at is null);
create policy "stories: editors read" on public.fajr_stories for select to authenticated
  using (private.has_permission('story.manage', city_id));
create policy "stories: editors insert" on public.fajr_stories for insert to authenticated
  with check (private.has_permission('story.manage', city_id));
create policy "stories: editors update" on public.fajr_stories for update to authenticated
  using (private.has_permission('story.manage', city_id)) with check (private.has_permission('story.manage', city_id));

create policy "story_images: read with story" on public.story_images for select to anon, authenticated
  using (exists (
    select 1 from public.fajr_stories s
    where s.id = story_id
      and ((s.status = 'published' and s.published_at <= now() and s.deleted_at is null)
           or private.has_permission('story.manage', s.city_id))
  ));
create policy "story_images: editors write" on public.story_images for all to authenticated
  using (exists (select 1 from public.fajr_stories s where s.id = story_id and private.has_permission('story.manage', s.city_id)))
  with check (exists (select 1 from public.fajr_stories s where s.id = story_id and private.has_permission('story.manage', s.city_id)));

-- -----------------------------------------------------------------------------
-- Events
-- -----------------------------------------------------------------------------
create policy "event_categories: public read" on public.event_categories for select to anon, authenticated using (true);
create policy "event_categories: editors write" on public.event_categories for all to authenticated
  using (private.has_permission('event.manage')) with check (private.has_permission('event.manage'));

create policy "events: public read published" on public.events for select to anon, authenticated
  using (is_published and deleted_at is null);
create policy "events: managers read" on public.events for select to authenticated
  using (private.has_permission('event.manage', city_id, null, mosque_id));
create policy "events: managers insert" on public.events for insert to authenticated
  with check (private.has_permission('event.manage', city_id, null, mosque_id));
create policy "events: managers update" on public.events for update to authenticated
  using (private.has_permission('event.manage', city_id, null, mosque_id))
  with check (private.has_permission('event.manage', city_id, null, mosque_id));

-- Interests are private to the member. Organisers use public.event_interest_count().
create policy "event_interests: read own" on public.event_interests for select to authenticated
  using (user_id = (select auth.uid()));
create policy "event_interests: add own for published events" on public.event_interests for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.events e where e.id = event_id and e.is_published and e.deleted_at is null)
  );
create policy "event_interests: remove own" on public.event_interests for delete to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Announcements
-- -----------------------------------------------------------------------------
create policy "announcements: public read live" on public.announcements for select to anon, authenticated
  using (
    is_published and published_at <= now() and (expires_at is null or expires_at > now())
    and (scope <> 'group' or private.is_group_member(group_id))
  );
create policy "announcements: managers read" on public.announcements for select to authenticated
  using (
    case scope
      when 'platform' then private.is_super_admin()
      when 'city' then private.has_permission('announcement.manage', city_id)
      when 'mosque' then private.has_permission('announcement.manage', city_id, null, mosque_id)
      when 'group' then private.can_manage_group(group_id)
    end
  );
create policy "announcements: managers write" on public.announcements for all to authenticated
  using (
    case scope
      when 'platform' then private.is_super_admin()
      when 'city' then private.has_permission('announcement.manage', city_id)
      when 'mosque' then private.has_permission('announcement.manage', city_id, null, mosque_id)
      when 'group' then private.can_manage_group(group_id)
    end
  )
  with check (
    case scope
      when 'platform' then private.is_super_admin()
      when 'city' then private.has_permission('announcement.manage', city_id)
      when 'mosque' then private.has_permission('announcement.manage', city_id, null, mosque_id)
      when 'group' then private.can_manage_group(group_id)
    end
  );

-- -----------------------------------------------------------------------------
-- Volunteers — details visible only to the volunteer and volunteer coordinators
-- -----------------------------------------------------------------------------
create policy "volunteer_skills: public read" on public.volunteer_skills for select to anon, authenticated using (true);
create policy "volunteer_skills: super admin write" on public.volunteer_skills for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy "volunteer_profiles: read own" on public.volunteer_profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy "volunteer_profiles: coordinators read" on public.volunteer_profiles for select to authenticated
  using (private.has_permission('volunteer.view', city_id));
create policy "volunteer_profiles: create own" on public.volunteer_profiles for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'new');
create policy "volunteer_profiles: update own" on public.volunteer_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "volunteer_profiles: coordinators update" on public.volunteer_profiles for update to authenticated
  using (private.has_permission('volunteer.manage', city_id)) with check (private.has_permission('volunteer.manage', city_id));
create policy "volunteer_profiles: delete own" on public.volunteer_profiles for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "volunteer_profile_skills: own" on public.volunteer_profile_skills for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "volunteer_profile_skills: coordinators read" on public.volunteer_profile_skills for select to authenticated
  using (exists (
    select 1 from public.volunteer_profiles v
    where v.user_id = volunteer_profile_skills.user_id and private.has_permission('volunteer.view', v.city_id)
  ));

create policy "volunteer_activities: authenticated read" on public.volunteer_activities for select to authenticated
  using (status <> 'cancelled' or private.has_permission('volunteer.manage', city_id));
create policy "volunteer_activities: coordinators write" on public.volunteer_activities for all to authenticated
  using (private.has_permission('volunteer.manage', city_id)) with check (private.has_permission('volunteer.manage', city_id));

create policy "volunteer_assignments: read own" on public.volunteer_assignments for select to authenticated
  using (volunteer_id = (select auth.uid()));
create policy "volunteer_assignments: coordinators manage" on public.volunteer_assignments for all to authenticated
  using (exists (select 1 from public.volunteer_activities a where a.id = activity_id and private.has_permission('volunteer.manage', a.city_id)))
  with check (exists (select 1 from public.volunteer_activities a where a.id = activity_id and private.has_permission('volunteer.manage', a.city_id)));
create policy "volunteer_assignments: respond own" on public.volunteer_assignments for update to authenticated
  using (volunteer_id = (select auth.uid()))
  with check (volunteer_id = (select auth.uid()) and status in ('accepted', 'declined'));

-- -----------------------------------------------------------------------------
-- Communication & platform
-- -----------------------------------------------------------------------------
-- Contact messages are only inserted through public.submit_contact_message() (rate limited).
create policy "contact_messages: managers read" on public.contact_messages for select to authenticated
  using (private.has_permission('message.manage', city_id));
create policy "contact_messages: managers update" on public.contact_messages for update to authenticated
  using (private.has_permission('message.manage', city_id)) with check (private.has_permission('message.manage', city_id));

create policy "notifications: read own" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "notifications: mark own read" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "notifications: delete own" on public.notifications for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "media: staff read" on public.media for select to authenticated
  using (private.has_permission('media.manage', city_id));
create policy "media: staff write" on public.media for all to authenticated
  using (private.has_permission('media.manage', city_id)) with check (private.has_permission('media.manage', city_id));

create policy "translations: public read" on public.translations for select to anon, authenticated using (true);
create policy "translations: super admin write" on public.translations for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy "platform_settings: public read" on public.platform_settings for select to anon, authenticated using (true);
create policy "platform_settings: super admin write" on public.platform_settings for all to authenticated
  using (private.is_super_admin()) with check (private.is_super_admin());

create policy "audit_logs: read in scope" on public.audit_logs for select to authenticated
  using (private.is_super_admin() or (city_id is not null and private.has_permission('audit.view', city_id)));

-- rate_limits: no policies — only SECURITY DEFINER functions touch it.

-- Append-only audit log, even for table owners' API roles.
revoke update, delete, truncate on public.audit_logs from anon, authenticated;
revoke all on public.rate_limits from anon, authenticated;
