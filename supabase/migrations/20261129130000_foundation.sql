-- =============================================================================
-- Rijal Al-Fajr · 01 · Foundation: extensions, schemas, enums, shared helpers
-- =============================================================================
-- Principle enforced by this schema: there is NO table, column or function that
-- records whether a person prayed or attended. Do not add one.

create extension if not exists postgis with schema extensions;
create extension if not exists pg_trgm with schema extensions;
create extension if not exists pgcrypto with schema extensions;

-- Internal helpers live in a schema that is NOT exposed through the Data API.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Localised text: {"ar": "...", "en": "..."} with at least one language.
-- Adding a language later (e.g. "so") needs no migration.
-- -----------------------------------------------------------------------------
create domain public.l10n as jsonb
  check (
    jsonb_typeof(value) = 'object'
    and (value ? 'ar' or value ? 'en')
  );

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
create type public.app_role as enum (
  'super_admin',
  'city_admin',
  'district_coordinator',
  'mosque_manager',
  'community_coordinator',
  'content_editor',
  'volunteer_coordinator'
);
comment on type public.app_role is
  'Administrative roles. Every signed-in user is implicitly a member; members have no row in user_roles.';

create type public.boundary_status as enum ('none', 'draft', 'verified');
create type public.verification_status as enum ('draft', 'pending', 'verified', 'rejected', 'changes_requested');
create type public.request_status as enum ('pending', 'approved', 'rejected', 'changes_requested');
create type public.group_status as enum ('active', 'archived');
create type public.join_policy as enum ('open', 'approval');
create type public.member_status as enum ('pending', 'active');
create type public.group_role as enum ('member', 'coordinator');
create type public.story_status as enum ('draft', 'review', 'published', 'archived');
create type public.announcement_scope as enum ('platform', 'city', 'mosque', 'group');
create type public.volunteer_status as enum ('new', 'contacted', 'active', 'paused');
create type public.activity_status as enum ('planned', 'needs_volunteers', 'staffed', 'completed', 'cancelled');
create type public.assignment_status as enum ('invited', 'accepted', 'declined', 'completed');
create type public.contact_subject as enum ('general', 'mosque_registration', 'partnership', 'volunteer', 'technical', 'other');
create type public.message_status as enum ('new', 'read', 'replied', 'archived');

-- -----------------------------------------------------------------------------
-- updated_at maintenance
-- -----------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
