-- Questions des étudiants sous une leçon, et réponses de l'équipe.
-- Aucun accès direct à la table : tout passe par les fonctions, qui ne montrent jamais à un étudiant qui a posé une question partagée.
create table public.lesson_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null check (char_length(question) between 5 and 2000),
  created_at timestamptz not null default now(),
  answer text check (char_length(answer) between 1 and 5000),
  answered_at timestamptz,
  is_shared boolean not null default false, -- visible par tous les étudiants de la formation, sans nom
  seen_at timestamptz, -- l'étudiant a vu la réponse
  check (not is_shared or answer is not null)
);
create index on public.lesson_questions (lesson_id);
create index on public.lesson_questions (user_id, created_at desc);
create index on public.lesson_questions (created_at) where answer is null;
alter table public.lesson_questions enable row level security;
revoke all on public.lesson_questions from anon, authenticated;

create function public.ask_question(p_lesson uuid, p_question text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not private.can_learn(private.course_of_lesson(p_lesson)) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('question:' || auth.uid(), 0));
  if (select count(*) from public.lesson_questions where user_id = auth.uid() and created_at > now() - interval '1 day') >= 10 then raise exception 'TOO_MANY_QUESTIONS'; end if;
  insert into public.lesson_questions (lesson_id, user_id, question) values (p_lesson, auth.uid(), btrim(p_question));
end;
$$;

-- Sous la leçon : ses propres questions, puis celles que l'équipe a partagées.
create function public.lesson_answers(p_lesson uuid)
returns table (id uuid, mine boolean, question text, answer text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select q.id, q.user_id = auth.uid(), q.question, q.answer, q.created_at
  from public.lesson_questions q
  where q.lesson_id = p_lesson and private.can_learn(private.course_of_lesson(p_lesson)) and (q.user_id = auth.uid() or q.is_shared)
  order by q.user_id = auth.uid() desc, q.created_at desc limit 50;
$$;

-- Réponses que l'étudiant n'a pas encore vues, pour l'accueil de son espace.
create function public.new_answers() returns table (lesson_id uuid, lesson text, course_slug text)
language sql stable security definer set search_path = '' as $$
  select l.id, l.title, c.slug
  from public.lesson_questions q join public.lessons l on l.id = q.lesson_id join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
  where q.user_id = auth.uid() and q.answer is not null and q.seen_at is null and private.can_learn(c.id)
  group by l.id, l.title, c.slug order by max(q.answered_at) desc limit 10;
$$;

create function public.see_answers(p_lesson uuid) returns void
language sql security definer set search_path = '' as $$
  update public.lesson_questions set seen_at = now() where lesson_id = p_lesson and user_id = auth.uid() and answer is not null and seen_at is null;
$$;

-- Équipe : les questions sans réponse d'abord. Un formateur ne voit que ses formations.
create function public.question_list(p_mine boolean default false)
returns table (id uuid, student text, question text, answer text, created_at timestamptz, is_shared boolean, lesson_id uuid, lesson text, course text)
language sql stable security definer set search_path = '' as $$
  select q.id, coalesce(nullif(btrim(p.first_name || ' ' || p.last_name), ''), 'Sans nom'), q.question, q.answer, q.created_at, q.is_shared, l.id, l.title, c.title
  from public.lesson_questions q join public.lessons l on l.id = q.lesson_id join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
    left join public.profiles p on p.id = q.user_id
  where private.can_edit_course(c.id) and (not p_mine or c.instructor_id = private.my_instructor())
  order by q.answer is not null, case when q.answer is null then q.created_at end, q.answered_at desc limit 200;
$$;

create function public.waiting_questions(p_mine boolean default false) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.lesson_questions q join public.lessons l on l.id = q.lesson_id join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
  where q.answer is null and private.can_edit_course(c.id) and (not p_mine or c.instructor_id = private.my_instructor());
$$;

-- Une réponse corrigée est de nouveau signalée à l'étudiant.
create function public.answer_question(p_question uuid, p_answer text, p_shared boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.lesson_questions q set answer = btrim(p_answer), is_shared = p_shared,
    answered_at = case when q.answer is distinct from btrim(p_answer) then now() else q.answered_at end,
    seen_at = case when q.answer is distinct from btrim(p_answer) then null else q.seen_at end
  where q.id = p_question and private.can_edit_course(private.course_of_lesson(q.lesson_id));
  if not found then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
end;
$$;

revoke all on function public.ask_question(uuid, text), public.lesson_answers(uuid), public.new_answers(), public.see_answers(uuid), public.question_list(boolean), public.waiting_questions(boolean),
  public.answer_question(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.ask_question(uuid, text), public.lesson_answers(uuid), public.new_answers(), public.see_answers(uuid), public.question_list(boolean), public.waiting_questions(boolean),
  public.answer_question(uuid, text, boolean) to authenticated;
