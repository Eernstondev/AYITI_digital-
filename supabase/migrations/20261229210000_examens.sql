-- Examen : les questions sont tirées au hasard et données une par une. Le temps et la note se calculent ici.
alter table public.courses
  add column exam_count smallint not null default 20 check (exam_count between 5 and 100),
  add column exam_minutes smallint not null default 20 check (exam_minutes between 5 and 180),
  add column exam_strict boolean not null default false; -- surveillé : trois sorties de la page arrêtent l'examen

drop function public.get_exam(uuid);
drop function public.submit_exam(uuid, jsonb);

-- questions : [{"q": texte, "o": réponses mélangées, "r": place de la bonne}]. answers : places choisies, dans l'ordre.
alter table public.exam_attempts
  alter column score_percent drop not null,
  alter column passed drop not null,
  add column questions jsonb not null default '[]',
  add column answers jsonb not null default '[]',
  add column is_strict boolean not null default false,
  add column exits smallint not null default 0,
  add column ends_at timestamptz not null default now(),
  add column finished_at timestamptz,
  add column reason text check (reason in ('sent', 'time', 'exits'));
create unique index on public.exam_attempts (user_id, course_id) where finished_at is null;

-- L'étudiant lit ses notes, jamais les questions ni les bonnes réponses.
revoke select on public.exam_attempts from authenticated;
grant select (id, user_id, course_id, score_percent, passed, created_at, finished_at, is_strict, exits, reason) on public.exam_attempts to authenticated;

-- Numéro impossible à deviner : on ne peut pas lister les noms en essayant 000001, 000002...
create or replace function private.issue_certificate(p_course uuid) returns text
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
                 upper(left(replace(gen_random_uuid()::text, '-', ''), 8))),
          auth.uid(), p_course, v_name, v_title)
  returning number into v_number;
  return v_number;
end;
$$;
drop sequence private.certificate_number;

create function private.close_exam(p_attempt uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  a public.exam_attempts;
  v_score int;
  v_passed boolean;
begin
  select * into a from public.exam_attempts where id = p_attempt and finished_at is null for update;
  if not found then return; end if;
  select count(*) filter (where a.answers -> (n - 1)::int = q -> 'r') * 100 / count(*) into v_score
  from jsonb_array_elements(a.questions) with ordinality as x (q, n);
  select p_reason <> 'exits' and v_score >= pass_percent into v_passed from public.courses where id = a.course_id;
  update public.exam_attempts set finished_at = now(), reason = p_reason, score_percent = v_score, passed = v_passed where id = a.id;
  if v_passed then perform private.issue_certificate(a.course_id); end if;
end;
$$;

-- Ce que l'étudiant a le droit de voir : la question en cours, ou le résultat.
create function private.exam_state(p_attempt uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  a public.exam_attempts;
  v_question jsonb;
begin
  select * into a from public.exam_attempts where id = p_attempt;
  if a.finished_at is null then
    v_question := a.questions -> jsonb_array_length(a.answers);
    return jsonb_build_object('id', a.id, 'position', jsonb_array_length(a.answers), 'total', jsonb_array_length(a.questions),
      'seconds', greatest(0, ceil(extract(epoch from a.ends_at - now()))), 'strict', a.is_strict, 'exits', a.exits,
      'question', v_question ->> 'q', 'options', v_question -> 'o');
  end if;
  return jsonb_build_object('id', a.id, 'score', a.score_percent, 'passed', a.passed, 'reason', a.reason, 'strict', a.is_strict, 'exits', a.exits,
    'certificate', (select number from public.certificates where user_id = a.user_id and course_id = a.course_id and revoked_at is null));
end;
$$;

-- Examen en cours de l'étudiant connecté, verrouillé. Fermé d'abord si le temps est passé.
create function private.own_exam(p_attempt uuid) returns public.exam_attempts
language plpgsql security definer set search_path = '' as $$
declare
  a public.exam_attempts;
begin
  select * into a from public.exam_attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found then raise exception 'EXAM_NOT_FOUND'; end if;
  -- Cinq secondes de marge pour une réponse partie à temps sur une connexion lente.
  if a.finished_at is null and now() > a.ends_at + interval '5 seconds' then
    perform private.close_exam(a.id, 'time');
    select * into a from public.exam_attempts where id = p_attempt;
  end if;
  return a;
end;
$$;

create function public.exam_info(p_course uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_open uuid;
begin
  if not private.can_learn(p_course) then raise exception 'NO_ACCESS'; end if;
  select id into v_open from public.exam_attempts where user_id = auth.uid() and course_id = p_course and finished_at is null;
  if v_open is not null and (private.own_exam(v_open)).finished_at is not null then v_open := null; end if;
  return (select jsonb_build_object(
    'questions', least(c.exam_count, (select count(*) from public.exam_questions where course_id = c.id)),
    'minutes', c.exam_minutes, 'pass', c.pass_percent, 'strict', c.exam_strict,
    'lessons_done', private.lessons_done(c.id),
    'left', greatest(0, 3 - count(a.id)), 'again_at', min(a.created_at) + interval '24 hours',
    'open', case when v_open is not null then private.exam_state(v_open) end)
  from public.courses c left join public.exam_attempts a on a.course_id = c.id and a.user_id = auth.uid() and a.created_at > now() - interval '24 hours'
  where c.id = p_course group by c.id);
end;
$$;

-- Trois essais par 24 heures. Un examen déjà commencé reprend où il en était.
create function public.start_exam(p_course uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  c public.courses;
  v_id uuid;
  v_questions jsonb;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text || p_course::text, 0));
  if not private.can_learn(p_course) then raise exception 'NO_ACCESS'; end if;
  select * into c from public.courses where id = p_course and certification = 'exam';
  if not found then raise exception 'NO_EXAM'; end if;
  select id into v_id from public.exam_attempts where user_id = auth.uid() and course_id = p_course and finished_at is null;
  if v_id is not null and (private.own_exam(v_id)).finished_at is null then return private.exam_state(v_id); end if;

  if exists (select 1 from public.certificates where user_id = auth.uid() and course_id = p_course) then raise exception 'ALREADY_CERTIFIED'; end if;
  if not private.lessons_done(p_course) then raise exception 'LESSONS_INCOMPLETE'; end if;
  if (select btrim(first_name || last_name) from public.profiles where id = auth.uid()) = '' then raise exception 'NAME_REQUIRED'; end if;
  if (select count(*) from public.exam_attempts where user_id = auth.uid() and course_id = p_course
        and created_at > now() - interval '24 hours') >= 3 then
    raise exception 'TOO_MANY_ATTEMPTS';
  end if;

  select jsonb_agg(jsonb_build_object('q', d.question, 'o', s.options, 'r', s.answer)) into v_questions
  from (select * from public.exam_questions where course_id = p_course order by random() limit c.exam_count) d
  cross join lateral (
    select jsonb_agg(m.label order by m.place) as options, min(m.place) filter (where m.old = d.correct_index) as answer
    from (select o.label, o.old - 1 as old, row_number() over (order by random()) - 1 as place
          from unnest(d.options) with ordinality as o (label, old)) m) s;
  if coalesce(jsonb_array_length(v_questions), 0) < 5 then raise exception 'EXAM_NOT_READY'; end if;

  insert into public.exam_attempts (user_id, course_id, questions, is_strict, ends_at)
  values (auth.uid(), p_course, v_questions, c.exam_strict, now() + make_interval(mins => c.exam_minutes)) returning id into v_id;
  return private.exam_state(v_id);
end;
$$;

-- p_position évite qu'une réponse envoyée deux fois compte pour la question suivante. p_choice vide : je ne sais pas.
create function public.answer_exam(p_attempt uuid, p_position int, p_choice int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  a public.exam_attempts := private.own_exam(p_attempt);
begin
  if a.finished_at is null and p_position = jsonb_array_length(a.answers) then
    update public.exam_attempts set answers = answers || jsonb_build_array(p_choice) where id = a.id;
    if p_position + 1 = jsonb_array_length(a.questions) then perform private.close_exam(a.id, 'sent'); end if;
  end if;
  return private.exam_state(a.id);
end;
$$;

-- L'étudiant a quitté la page. En mode surveillé, la troisième sortie arrête l'examen.
create function public.leave_exam(p_attempt uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  a public.exam_attempts := private.own_exam(p_attempt);
begin
  if a.finished_at is null then
    update public.exam_attempts set exits = least(exits + 1, 1000) where id = a.id;
    if a.is_strict and a.exits + 1 >= 3 then perform private.close_exam(a.id, 'exits'); end if;
  end if;
  return private.exam_state(a.id);
end;
$$;

revoke all on function private.close_exam(uuid, text), private.exam_state(uuid), private.own_exam(uuid) from public;
revoke all on function public.exam_info(uuid), public.start_exam(uuid), public.answer_exam(uuid, int, int), public.leave_exam(uuid) from public, anon;
grant execute on function public.exam_info(uuid), public.start_exam(uuid), public.answer_exam(uuid, int, int), public.leave_exam(uuid) to authenticated;
