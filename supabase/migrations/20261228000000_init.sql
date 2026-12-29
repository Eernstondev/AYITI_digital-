-- AYITI DIGITAL : schéma initial (Supabase, PostgreSQL 15+). À exécuter une fois, sur un projet vide.
-- Textes traduits du site : jsonb {"fr": "...", "ht": "...", "en": "..."}, le français est obligatoire.
-- Un cours est écrit dans sa propre langue (courses.language).

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create type public.app_role as enum ('super_admin', 'admin', 'academic', 'instructor');
create type public.course_level as enum ('beginner', 'intermediate', 'advanced');
create type public.certification_mode as enum ('exam', 'progress');
create type public.payment_provider as enum ('moncash', 'natcash', 'card', 'bank_transfer');
create type public.payment_status as enum ('pending', 'approved', 'rejected', 'refunded');
create type public.order_status as enum ('open', 'paid', 'cancelled');

create function private.is_i18n(v jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select jsonb_typeof(v) = 'object' and coalesce(v ->> 'fr', '') <> '';
$$;

-- ==================== Comptes et rôles ====================

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null default '' check (char_length(first_name) <= 60),
  last_name text not null default '' check (char_length(last_name) <= 60),
  phone text not null default '' check (char_length(phone) <= 20),
  country text not null default '' check (char_length(country) <= 60),
  locale text not null default 'fr' check (locale in ('fr', 'ht', 'en')),
  created_at timestamptz not null default now()
);

-- Un compte sans ligne ici est un étudiant.
create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);

create function private.has_role(variadic roles public.app_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and (role = 'super_admin' or role = any (roles)));
$$;

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}');
begin
  insert into public.profiles (id, first_name, last_name, phone, country, locale)
  values (new.id, left(coalesce(meta ->> 'first_name', ''), 60), left(coalesce(meta ->> 'last_name', ''), 60),
          left(coalesce(meta ->> 'phone', ''), 20), left(coalesce(meta ->> 'country', ''), 60),
          case when meta ->> 'locale' in ('fr', 'ht', 'en') then meta ->> 'locale' else 'fr' end);
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ==================== Site et catalogue ====================

create table public.site_settings (
  key text primary key,
  value jsonb not null
);

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description jsonb not null check (private.is_i18n(description)),
  position smallint not null default 0
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories (id) on delete restrict check (parent_id <> id),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  code text not null check (code ~ '^[A-Z]{3}$'), -- utilisé dans le numéro des certificats
  name jsonb not null check (private.is_i18n(name)),
  icon text not null default 'book-open',
  position smallint not null default 0
);
create index on public.categories (parent_id);

create table public.instructors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  name text not null,
  bio text not null default '',
  photo_path text
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  instructor_id uuid references public.instructors (id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 3 and 140),
  summary text not null default '',
  description text not null default '',
  objectives text[] not null default '{}',
  skills text[] not null default '{}',
  prerequisites text not null default '',
  level public.course_level not null default 'beginner',
  language text not null check (language in ('fr', 'ht', 'en')),
  hours numeric(5, 1) not null default 0 check (hours >= 0),
  price_htg integer not null check (price_htg >= 0), -- 0 = gratuit
  in_subscription boolean not null default false,
  is_popular boolean not null default false,
  certification public.certification_mode not null default 'progress',
  pass_percent smallint not null default 70 check (pass_percent between 1 and 100),
  cover_path text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  search tsvector generated always as (to_tsvector('simple', title || ' ' || summary)) stored
);
create index on public.courses (category_id);
create index on public.courses (instructor_id);
create index on public.courses (published_at desc) where is_published;
create index on public.courses using gin (search);

create function private.set_published_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.is_published and new.published_at is null then new.published_at := now(); end if;
  return new;
end;
$$;
create trigger courses_published_at before insert or update on public.courses
  for each row execute function private.set_published_at();

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  position smallint not null,
  unique (course_id, position) deferrable
);

-- Titres visibles par tous (programme du cours). Le contenu payant est dans lesson_contents.
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  title text not null,
  position smallint not null,
  is_required boolean not null default true,
  unique (module_id, position) deferrable
);

create table public.lesson_contents (
  lesson_id uuid primary key references public.lessons (id) on delete cascade,
  body text not null default '',
  video_path text,
  pdf_path text,
  quiz jsonb not null default '[]' check (jsonb_typeof(quiz) = 'array'), -- entraînement, corrigé dans l'app
  updated_at timestamptz not null default now()
);

create function private.course_of_lesson(p_lesson uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select m.course_id from public.lessons l join public.modules m on m.id = l.module_id where l.id = p_lesson;
$$;

-- ==================== Ventes ====================

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null check (private.is_i18n(name)),
  months smallint not null check (months in (1, 12)),
  price_htg integer not null check (price_htg > 0),
  is_active boolean not null default true
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  course_id uuid references public.courses (id) on delete restrict,
  plan_id uuid references public.plans (id) on delete restrict,
  amount_htg integer not null check (amount_htg > 0),
  status public.order_status not null default 'open',
  created_at timestamptz not null default now(),
  check (num_nonnulls(course_id, plan_id) = 1)
);
create index on public.orders (user_id);
create index on public.orders (course_id);
create index on public.orders (plan_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  provider public.payment_provider not null,
  reference text not null check (char_length(reference) between 4 and 80),
  status public.payment_status not null default 'pending',
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.payments (order_id);
-- Une même transaction ne peut pas payer deux commandes.
create unique index on public.payments (provider, lower(reference)) where status <> 'rejected';

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  order_id uuid not null unique references public.orders (id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at)
);
create index on public.subscriptions (user_id, ends_at);

-- ==================== Apprentissage ====================

-- lifetime : cours gratuit ou acheté. Sinon l'accès dépend d'un abonnement actif.
create table public.enrollments (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete restrict,
  lifetime boolean not null,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);
create index on public.enrollments (course_id);

create function private.has_subscription() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.subscriptions
    where user_id = (select auth.uid()) and now() >= starts_at and now() < ends_at);
$$;

create function private.can_learn(p_course uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.enrollments e join public.courses c on c.id = e.course_id
    where e.user_id = (select auth.uid()) and e.course_id = p_course
      and (e.lifetime or (c.in_subscription and private.has_subscription())));
$$;

create function private.can_edit_course(p_course uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_role('admin', 'academic') or (private.has_role('instructor') and exists (
    select 1 from public.courses c join public.instructors i on i.id = c.instructor_id
    where c.id = p_course and i.user_id = (select auth.uid())));
$$;

create table public.lesson_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  position_seconds integer not null default 0 check (position_seconds >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(), -- la plus récente = leçon à reprendre
  primary key (user_id, lesson_id)
);
create index on public.lesson_progress (lesson_id);

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger lesson_progress_touch before update on public.lesson_progress
  for each row execute function private.touch_updated_at();
create trigger lesson_contents_touch before update on public.lesson_contents
  for each row execute function private.touch_updated_at();

create table public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  question text not null,
  options text[] not null check (cardinality(options) between 2 and 6),
  correct_index smallint not null, -- commence à 0
  check (correct_index >= 0 and correct_index < cardinality(options))
);
create index on public.exam_questions (course_id);

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  score_percent smallint not null check (score_percent between 0 and 100),
  passed boolean not null,
  created_at timestamptz not null default now()
);
create index on public.exam_attempts (user_id, course_id, created_at);
create index on public.exam_attempts (course_id);

create sequence private.certificate_number;
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  number text not null unique, -- AYD-2027-TEC-000001
  user_id uuid not null references auth.users (id) on delete restrict,
  course_id uuid not null references public.courses (id) on delete restrict,
  student_name text not null,
  course_title text not null,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (user_id, course_id)
);
create index on public.certificates (course_id);

create table public.newsletter_subscribers (
  email text primary key check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  locale text not null default 'fr' check (locale in ('fr', 'ht', 'en')),
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  table_name text not null,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);
create index on public.audit_log (created_at desc);

create function private.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (actor_id, action, table_name, old_data, new_data)
  values (auth.uid(), tg_op, tg_table_name,
          case when tg_op <> 'INSERT' then to_jsonb(old) end, case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return null;
end;
$$;
create trigger audit after insert or update or delete on public.user_roles for each row execute function private.audit();
create trigger audit after insert or update or delete on public.courses for each row execute function private.audit();
create trigger audit after insert or update or delete on public.categories for each row execute function private.audit();
create trigger audit after insert or update or delete on public.plans for each row execute function private.audit();
create trigger audit after insert or update or delete on public.site_settings for each row execute function private.audit();
create trigger audit after update on public.payments for each row execute function private.audit();
create trigger audit after insert or update on public.certificates for each row execute function private.audit();

-- ==================== Fonctions appelées par l'app ====================

-- Cours gratuit ou inclus dans l'abonnement actif.
create function public.enroll(p_course uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  c public.courses;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into c from public.courses where id = p_course and is_published;
  if not found then raise exception 'COURSE_NOT_FOUND'; end if;
  if c.price_htg > 0 and not (c.in_subscription and private.has_subscription()) then
    raise exception 'PAYMENT_REQUIRED';
  end if;
  insert into public.enrollments (user_id, course_id, lifetime)
  values (auth.uid(), p_course, c.price_htg = 0) on conflict do nothing;
end;
$$;

-- Le montant est toujours calculé ici, jamais envoyé par le navigateur.
create function public.create_order(p_course uuid default null, p_plan uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_amount integer;
  v_order uuid;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if num_nonnulls(p_course, p_plan) <> 1 then raise exception 'INVALID_ORDER'; end if;
  if p_course is not null then
    select price_htg into v_amount from public.courses where id = p_course and is_published and price_htg > 0;
    if exists (select 1 from public.enrollments where user_id = auth.uid() and course_id = p_course and lifetime) then
      raise exception 'ALREADY_OWNED';
    end if;
  else
    select price_htg into v_amount from public.plans where id = p_plan and is_active;
  end if;
  if v_amount is null then raise exception 'NOT_FOR_SALE'; end if;

  select id into v_order from public.orders
  where user_id = auth.uid() and status = 'open' and amount_htg = v_amount
    and course_id is not distinct from p_course and plan_id is not distinct from p_plan
  limit 1;
  if v_order is null then
    insert into public.orders (user_id, course_id, plan_id, amount_htg)
    values (auth.uid(), p_course, p_plan, v_amount) returning id into v_order;
  end if;
  return v_order;
end;
$$;

-- L'étudiant déclare le numéro de transaction. Cela n'ouvre aucun accès.
create function public.submit_payment(p_order uuid, p_provider public.payment_provider, p_reference text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  perform 1 from public.orders where id = p_order and user_id = auth.uid() and status = 'open' for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if exists (select 1 from public.payments where order_id = p_order and status = 'pending') then
    raise exception 'PAYMENT_ALREADY_PENDING';
  end if;
  insert into public.payments (order_id, provider, reference)
  values (p_order, p_provider, btrim(p_reference)) returning id into v_id;
  return v_id;
exception when unique_violation then
  raise exception 'REFERENCE_ALREADY_USED';
end;
$$;

-- Seul passage qui ouvre un accès payant : un administrateur, ou le serveur après contrôle chez le fournisseur.
create function public.review_payment(p_payment uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  o public.orders;
  v_months smallint;
  v_start timestamptz;
begin
  if not (private.has_role('admin') or coalesce(auth.jwt() ->> 'role', '') = 'service_role') then
    raise exception 'FORBIDDEN';
  end if;
  update public.payments set status = case when p_approve then 'approved' else 'rejected' end::public.payment_status,
    reviewed_by = auth.uid(), reviewed_at = now()
  where id = p_payment and status = 'pending';
  if not found then raise exception 'PAYMENT_NOT_PENDING'; end if;
  if not p_approve then return; end if;

  update public.orders set status = 'paid'
  where id = (select order_id from public.payments where id = p_payment) and status = 'open'
  returning * into o;
  if o.id is null then raise exception 'ORDER_NOT_OPEN'; end if;

  if o.course_id is not null then
    insert into public.enrollments (user_id, course_id, lifetime) values (o.user_id, o.course_id, true)
    on conflict (user_id, course_id) do update set lifetime = true;
  else
    perform pg_advisory_xact_lock(hashtextextended(o.user_id::text, 0));
    select months into v_months from public.plans where id = o.plan_id;
    -- Un renouvellement s'ajoute à la fin de la période en cours.
    select greatest(now(), max(ends_at)) into v_start from public.subscriptions where user_id = o.user_id;
    insert into public.subscriptions (user_id, order_id, starts_at, ends_at)
    values (o.user_id, o.id, v_start, v_start + make_interval(months => v_months));
  end if;
end;
$$;

create function private.lessons_done(p_course uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = p_course)
    and not exists (
      select 1 from public.lessons l join public.modules m on m.id = l.module_id
      where m.course_id = p_course and l.is_required and not exists (
        select 1 from public.lesson_progress p
        where p.lesson_id = l.id and p.user_id = (select auth.uid()) and p.completed_at is not null));
$$;

create function private.issue_certificate(p_course uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_name text;
  v_title text;
  v_code text;
  v_number text;
begin
  select number into v_number from public.certificates where user_id = auth.uid() and course_id = p_course;
  if found then return v_number; end if;
  select btrim(first_name || ' ' || last_name) into v_name from public.profiles where id = auth.uid();
  if coalesce(v_name, '') = '' then raise exception 'NAME_REQUIRED'; end if;
  select c.title, k.code into v_title, v_code
  from public.courses c join public.categories k on k.id = c.category_id where c.id = p_course;
  insert into public.certificates (number, user_id, course_id, student_name, course_title)
  values (format('AYD-%s-%s-%s', to_char(now() at time zone 'America/Port-au-Prince', 'YYYY'), v_code,
                 lpad(nextval('private.certificate_number')::text, 6, '0')),
          auth.uid(), p_course, v_name, v_title)
  returning number into v_number;
  return v_number;
end;
$$;

-- Certification après validation des activités et de la progression.
create function public.claim_certificate(p_course uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if not exists (select 1 from public.courses where id = p_course and certification = 'progress') then
    raise exception 'EXAM_REQUIRED';
  end if;
  if not private.can_learn(p_course) then raise exception 'NO_ACCESS'; end if;
  if not private.lessons_done(p_course) then raise exception 'LESSONS_INCOMPLETE'; end if;
  return private.issue_certificate(p_course);
end;
$$;

create function public.get_exam(p_course uuid) returns table (id uuid, question text, options text[])
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.can_learn(p_course) then raise exception 'NO_ACCESS'; end if;
  if not private.lessons_done(p_course) then raise exception 'LESSONS_INCOMPLETE'; end if;
  return query select q.id, q.question, q.options from public.exam_questions q where q.course_id = p_course order by q.id;
end;
$$;

-- p_answers : {"<id question>": <index choisi>}. Trois essais par 24 heures.
create function public.submit_exam(p_course uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_total int;
  v_score int;
  v_passed boolean;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then raise exception 'INVALID_ANSWERS'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text || p_course::text, 0));
  if not private.can_learn(p_course) then raise exception 'NO_ACCESS'; end if;
  if not private.lessons_done(p_course) then raise exception 'LESSONS_INCOMPLETE'; end if;
  if (select count(*) from public.exam_attempts where user_id = auth.uid() and course_id = p_course
        and created_at > now() - interval '24 hours') >= 3 then
    raise exception 'TOO_MANY_ATTEMPTS';
  end if;

  select count(*), count(*) filter (where p_answers ->> id::text = correct_index::text) * 100 / nullif(count(*), 0)
  into v_total, v_score from public.exam_questions where course_id = p_course;
  if v_total = 0 then raise exception 'EXAM_NOT_READY'; end if;
  select v_score >= pass_percent into v_passed from public.courses where id = p_course;

  insert into public.exam_attempts (user_id, course_id, score_percent, passed)
  values (auth.uid(), p_course, v_score, v_passed);
  return jsonb_build_object('passed', v_passed, 'score_percent', v_score, 'certificate',
    case when v_passed then private.issue_certificate(p_course) end);
end;
$$;

create function public.revoke_certificate(p_number text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('admin', 'academic') then raise exception 'FORBIDDEN'; end if;
  update public.certificates set revoked_at = now() where number = p_number and revoked_at is null;
  if not found then raise exception 'CERTIFICATE_NOT_FOUND'; end if;
end;
$$;

-- Page publique ouverte par le QR code.
create function public.verify_certificate(p_number text)
returns table (number text, student_name text, course_title text, issued_at timestamptz, is_valid boolean)
language sql stable security definer set search_path = '' as $$
  select c.number, c.student_name, c.course_title, c.issued_at, c.revoked_at is null
  from public.certificates c where c.number = upper(btrim(p_number));
$$;

-- ==================== Droits ====================

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;

grant execute on function private.has_role(public.app_role[]), private.can_learn(uuid), private.can_edit_course(uuid),
  private.course_of_lesson(uuid), private.is_i18n(jsonb) to anon, authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;
grant execute on function public.enroll(uuid), public.create_order(uuid, uuid),
  public.submit_payment(uuid, public.payment_provider, text), public.claim_certificate(uuid), public.get_exam(uuid),
  public.submit_exam(uuid, jsonb), public.revoke_certificate(text) to authenticated;
grant execute on function public.review_payment(uuid, boolean) to authenticated, service_role;

grant select on public.site_settings, public.departments, public.categories, public.instructors, public.courses,
  public.modules, public.lessons, public.plans to anon, authenticated;
grant insert, update, delete on public.site_settings, public.departments, public.categories, public.instructors,
  public.courses, public.modules, public.lessons, public.plans, public.user_roles to authenticated;
grant select, insert, update, delete on public.lesson_contents, public.exam_questions to authenticated;
grant select on public.profiles, public.user_roles, public.orders, public.payments, public.subscriptions,
  public.enrollments, public.lesson_progress, public.exam_attempts, public.certificates,
  public.newsletter_subscribers, public.audit_log to authenticated;
grant update (first_name, last_name, phone, country, locale) on public.profiles to authenticated;
grant insert (user_id, lesson_id, position_seconds, completed_at) on public.lesson_progress to authenticated;
grant update (user_id, lesson_id, position_seconds, completed_at) on public.lesson_progress to authenticated;
grant insert (email, locale) on public.newsletter_subscribers to anon, authenticated;

-- ==================== Row Level Security ====================

do $$
declare
  t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

create policy "profil: lecture" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.has_role('admin', 'academic')));
create policy "profil: modification" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "roles: lecture" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select private.has_role('admin')));
create policy "roles: ajout" on public.user_roles for insert to authenticated with check ((select private.has_role('super_admin')));
create policy "roles: retrait" on public.user_roles for delete to authenticated using ((select private.has_role('super_admin')));

create policy "reglages: lecture" on public.site_settings for select to anon, authenticated using (true);
create policy "reglages: ajout" on public.site_settings for insert to authenticated with check ((select private.has_role('admin')));
create policy "reglages: modification" on public.site_settings for update to authenticated using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));
create policy "reglages: suppression" on public.site_settings for delete to authenticated using ((select private.has_role('admin')));

create policy "departements: lecture" on public.departments for select to anon, authenticated using (true);
create policy "departements: ajout" on public.departments for insert to authenticated with check ((select private.has_role('admin')));
create policy "departements: modification" on public.departments for update to authenticated using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));
create policy "departements: suppression" on public.departments for delete to authenticated using ((select private.has_role('admin')));

create policy "categories: lecture" on public.categories for select to anon, authenticated using (true);
create policy "categories: ajout" on public.categories for insert to authenticated with check ((select private.has_role('admin', 'academic')));
create policy "categories: modification" on public.categories for update to authenticated using ((select private.has_role('admin', 'academic'))) with check ((select private.has_role('admin', 'academic')));
create policy "categories: suppression" on public.categories for delete to authenticated using ((select private.has_role('admin', 'academic')));

create policy "formateurs: lecture" on public.instructors for select to anon, authenticated using (true);
create policy "formateurs: ajout" on public.instructors for insert to authenticated with check ((select private.has_role('admin', 'academic')));
create policy "formateurs: modification" on public.instructors for update to authenticated using ((select private.has_role('admin', 'academic'))) with check ((select private.has_role('admin', 'academic')));
create policy "formateurs: suppression" on public.instructors for delete to authenticated using ((select private.has_role('admin', 'academic')));

create policy "abonnements proposes: lecture" on public.plans for select to anon, authenticated using (is_active or (select private.has_role('admin')));
create policy "abonnements proposes: ajout" on public.plans for insert to authenticated with check ((select private.has_role('admin')));
create policy "abonnements proposes: modification" on public.plans for update to authenticated using ((select private.has_role('admin'))) with check ((select private.has_role('admin')));
create policy "abonnements proposes: suppression" on public.plans for delete to authenticated using ((select private.has_role('admin')));

-- Créer, publier et fixer un prix : équipe interne. Le formateur modifie seulement le contenu de ses cours.
create policy "cours: lecture" on public.courses for select to anon, authenticated using (is_published or private.can_edit_course(id) or private.can_learn(id));
create policy "cours: ajout" on public.courses for insert to authenticated with check ((select private.has_role('admin', 'academic')));
create policy "cours: modification" on public.courses for update to authenticated using ((select private.has_role('admin', 'academic'))) with check ((select private.has_role('admin', 'academic')));
create policy "cours: suppression" on public.courses for delete to authenticated using ((select private.has_role('admin')));

-- La sous-requête applique la RLS de la table parente : un brouillon reste invisible.
create policy "modules: lecture" on public.modules for select to anon, authenticated using (exists (select 1 from public.courses c where c.id = course_id));
create policy "modules: ajout" on public.modules for insert to authenticated with check (private.can_edit_course(course_id));
create policy "modules: modification" on public.modules for update to authenticated using (private.can_edit_course(course_id)) with check (private.can_edit_course(course_id));
create policy "modules: suppression" on public.modules for delete to authenticated using (private.can_edit_course(course_id));

create policy "lecons: lecture" on public.lessons for select to anon, authenticated using (exists (select 1 from public.modules m where m.id = module_id));
create policy "lecons: ajout" on public.lessons for insert to authenticated with check (exists (select 1 from public.modules m where m.id = module_id and private.can_edit_course(m.course_id)));
create policy "lecons: modification" on public.lessons for update to authenticated using (private.can_edit_course(private.course_of_lesson(id))) with check (exists (select 1 from public.modules m where m.id = module_id and private.can_edit_course(m.course_id)));
create policy "lecons: suppression" on public.lessons for delete to authenticated using (private.can_edit_course(private.course_of_lesson(id)));

create policy "contenu: lecture" on public.lesson_contents for select to authenticated
  using (private.can_learn(private.course_of_lesson(lesson_id)) or private.can_edit_course(private.course_of_lesson(lesson_id)));
create policy "contenu: ajout" on public.lesson_contents for insert to authenticated with check (private.can_edit_course(private.course_of_lesson(lesson_id)));
create policy "contenu: modification" on public.lesson_contents for update to authenticated using (private.can_edit_course(private.course_of_lesson(lesson_id))) with check (private.can_edit_course(private.course_of_lesson(lesson_id)));
create policy "contenu: suppression" on public.lesson_contents for delete to authenticated using (private.can_edit_course(private.course_of_lesson(lesson_id)));

create policy "examen: equipe" on public.exam_questions for all to authenticated using (private.can_edit_course(course_id)) with check (private.can_edit_course(course_id));

create policy "commandes: lecture" on public.orders for select to authenticated using (user_id = (select auth.uid()) or (select private.has_role('admin')));
create policy "paiements: lecture" on public.payments for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id));
create policy "abonnements: lecture" on public.subscriptions for select to authenticated using (user_id = (select auth.uid()) or (select private.has_role('admin')));
create policy "inscriptions: lecture" on public.enrollments for select to authenticated using (user_id = (select auth.uid()) or (select private.has_role('admin', 'academic')));
create policy "resultats: lecture" on public.exam_attempts for select to authenticated using (user_id = (select auth.uid()) or (select private.has_role('admin', 'academic')));
create policy "certificats: lecture" on public.certificates for select to authenticated using (user_id = (select auth.uid()) or (select private.has_role('admin', 'academic')));

create policy "progression: lecture" on public.lesson_progress for select to authenticated using (user_id = (select auth.uid()) or (select private.has_role('admin', 'academic')));
create policy "progression: ajout" on public.lesson_progress for insert to authenticated with check (user_id = (select auth.uid()) and private.can_learn(private.course_of_lesson(lesson_id)));
create policy "progression: modification" on public.lesson_progress for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and private.can_learn(private.course_of_lesson(lesson_id)));

create policy "nouvelles: abonnement" on public.newsletter_subscribers for insert to anon, authenticated with check (true);
create policy "nouvelles: lecture" on public.newsletter_subscribers for select to authenticated using ((select private.has_role('admin')));
create policy "journal: lecture" on public.audit_log for select to authenticated using ((select private.has_role('admin')));

-- ==================== Fichiers ====================
-- public : couvertures et photos. lessons : vidéos et PDF, rangés dans <id de la leçon>/<fichier>.

insert into storage.buckets (id, name, public) values ('public', 'public', true), ('lessons', 'lessons', false);

create function private.lesson_course_from_path(p_name text) returns uuid
language sql stable security definer set search_path = '' as $$
  select private.course_of_lesson(case when split_part(p_name, '/', 1) ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then split_part(p_name, '/', 1)::uuid end);
$$;
revoke all on function private.lesson_course_from_path(text) from public;
grant execute on function private.lesson_course_from_path(text) to authenticated;

create policy "ayd: lire un fichier de lecon" on storage.objects for select to authenticated
  using (bucket_id = 'lessons' and (private.can_learn(private.lesson_course_from_path(name)) or private.can_edit_course(private.lesson_course_from_path(name))));
create policy "ayd: ajouter un fichier de lecon" on storage.objects for insert to authenticated
  with check (bucket_id = 'lessons' and private.can_edit_course(private.lesson_course_from_path(name)));
create policy "ayd: supprimer un fichier de lecon" on storage.objects for delete to authenticated
  using (bucket_id = 'lessons' and private.can_edit_course(private.lesson_course_from_path(name)));
create policy "ayd: lister les images publiques" on storage.objects for select to authenticated
  using (bucket_id = 'public' and (select private.has_role('admin', 'academic')));
create policy "ayd: ajouter une image publique" on storage.objects for insert to authenticated
  with check (bucket_id = 'public' and (select private.has_role('admin', 'academic')));
create policy "ayd: supprimer une image publique" on storage.objects for delete to authenticated
  using (bucket_id = 'public' and (select private.has_role('admin', 'academic')));

-- ==================== Données de départ ====================

insert into public.departments (slug, name, position, description) values
  ('academy', 'AD Academy', 1, '{"fr": "Formation et éducation.", "ht": "Fòmasyon ak edikasyon.", "en": "Training and education."}'),
  ('developers', 'AD Developers', 2, '{"fr": "Développement de logiciels et d''applications.", "ht": "Devlopman lojisyèl ak aplikasyon.", "en": "Software and app development."}'),
  ('ai-lab', 'AD AI Lab', 3, '{"fr": "Intelligence artificielle et automatisation.", "ht": "Entèlijans atifisyèl ak otomatizasyon.", "en": "Artificial intelligence and automation."}'),
  ('innovation', 'AD Innovation', 4, '{"fr": "Recherche et innovation.", "ht": "Rechèch ak inovasyon.", "en": "Research and innovation."}'),
  ('creative', 'AD Creative', 5, '{"fr": "Graphisme, design et communication.", "ht": "Grafis, konsepsyon ak kominikasyon.", "en": "Graphics, design and communication."}'),
  ('community', 'AD Community', 6, '{"fr": "Communauté, événements et partenariats.", "ht": "Kominote, evènman ak patenarya.", "en": "Community, events and partnerships."}');

insert into public.categories (slug, code, icon, position, name) values
  ('technologie', 'TEC', 'monitor', 1, '{"fr": "Technologie", "ht": "Teknoloji", "en": "Technology"}'),
  ('business', 'BUS', 'briefcase', 2, '{"fr": "Business", "ht": "Biznis", "en": "Business"}'),
  ('design', 'DES', 'palette', 3, '{"fr": "Design", "ht": "Konsepsyon", "en": "Design"}'),
  ('langues', 'LAN', 'languages', 4, '{"fr": "Langues", "ht": "Lang", "en": "Languages"}'),
  ('sciences', 'SCI', 'flask-conical', 5, '{"fr": "Sciences", "ht": "Syans", "en": "Sciences"}'),
  ('metiers', 'MET', 'hammer', 6, '{"fr": "Métiers pratiques", "ht": "Metye pratik", "en": "Practical trades"}'),
  ('leadership', 'LEA', 'megaphone', 7, '{"fr": "Leadership", "ht": "Lidèchip", "en": "Leadership"}');
