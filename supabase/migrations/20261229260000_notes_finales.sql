-- Barème facultatif d'une formation, en pourcentage. Sans barème, seul l'examen compte.
alter table public.courses add column grading jsonb check (grading is null or
  (grading ->> 'quiz')::int + (grading ->> 'exercise')::int + (grading ->> 'project')::int + (grading ->> 'exam')::int = 100);
alter table public.assignments add column kind text not null default 'exercise' check (kind in ('exercise', 'project'));
alter table public.lesson_progress add column quiz_score smallint check (quiz_score between 0 and 100); -- écrit seulement par save_quiz

-- Note du quiz : les premières réponses comptent, les essais suivants servent à apprendre.
create function public.save_quiz(p_lesson uuid, p_answers int[]) returns int
language plpgsql security definer set search_path = '' as $$
declare
  v_score int;
begin
  if not private.lesson_open(p_lesson) then raise exception 'NO_ACCESS'; end if;
  select count(*) filter (where (q ->> 'answer')::int = p_answers[n]) * 100 / nullif(count(*), 0) into v_score
  from public.lesson_contents c, jsonb_array_elements(c.quiz) with ordinality as x (q, n) where c.lesson_id = p_lesson;
  if v_score is null then return null; end if;
  insert into public.lesson_progress (user_id, lesson_id, quiz_score) values (auth.uid(), p_lesson, v_score)
  on conflict (user_id, lesson_id) do update set quiz_score = coalesce(public.lesson_progress.quiz_score, excluded.quiz_score)
  returning quiz_score into v_score;
  return v_score;
end;
$$;

-- Note finale d'un étudiant. Une partie qui n'est pas encore notée compte pour zéro et reste vide dans le détail.
create function private.grade(p_course uuid, p_user uuid, p_exam int default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  with parts as (
    select c.grading g,
      (select round(avg(coalesce(p.quiz_score, 0))) from public.lessons l join public.modules m on m.id = l.module_id join public.lesson_contents x on x.lesson_id = l.id
        left join public.lesson_progress p on p.lesson_id = l.id and p.user_id = p_user
        where m.course_id = c.id and l.is_ready and jsonb_array_length(x.quiz) > 0) quiz,
      (select round(avg(coalesce(s.grade, 0))) from public.assignments a left join public.submissions s on s.assignment_id = a.id and s.user_id = p_user and s.status = 'accepted'
        where a.course_id = c.id and a.is_required and a.kind = 'exercise') exercise,
      (select round(avg(coalesce(s.grade, 0))) from public.assignments a left join public.submissions s on s.assignment_id = a.id and s.user_id = p_user and s.status = 'accepted'
        where a.course_id = c.id and a.is_required and a.kind = 'project') project,
      coalesce(p_exam, (select max(e.score_percent) from public.exam_attempts e where e.course_id = c.id and e.user_id = p_user and e.finished_at is not null and e.reason <> 'exits')) exam
    from public.courses c where c.id = p_course and c.grading is not null)
  select jsonb_build_object('quiz', quiz, 'exercise', exercise, 'project', project, 'exam', exam,
    'total', floor(((g ->> 'quiz')::int * coalesce(quiz, 0) + (g ->> 'exercise')::int * coalesce(exercise, 0) + (g ->> 'project')::int * coalesce(project, 0) + (g ->> 'exam')::int * coalesce(exam, 0)) / 100.0))
  from parts;
$$;
create function public.my_grade(p_course uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select private.grade(p_course, auth.uid()) where private.can_learn(p_course);
$$;

-- Avec un barème, la moyenne générale décide du certificat au lieu de la note d'examen seule.
create or replace function private.close_exam(p_attempt uuid, p_reason text) returns void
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
  select p_reason <> 'exits' and coalesce((private.grade(id, a.user_id, v_score) ->> 'total')::int, v_score) >= pass_percent into v_passed from public.courses where id = a.course_id;
  update public.exam_attempts set finished_at = now(), reason = p_reason, score_percent = v_score, passed = v_passed where id = a.id;
  if v_passed then perform private.issue_certificate(a.course_id); end if;
end;
$$;

create or replace function public.grade_submission(p_submission uuid, p_accept boolean, p_grade int, p_feedback text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_accept and p_grade is null and exists (
    select 1 from public.submissions s join public.assignments a on a.id = s.assignment_id join public.courses c on c.id = a.course_id
    where s.id = p_submission and a.is_required and c.grading is not null) then raise exception 'GRADE_REQUIRED' using errcode = '22023'; end if;
  update public.submissions s set status = case when p_accept then 'accepted' else 'redo' end, grade = p_grade, feedback = left(coalesce(p_feedback, ''), 5000), graded_at = now()
  where s.id = p_submission and private.can_edit_course(private.course_of_assignment(s.assignment_id));
  if not found then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
end;
$$;

revoke all on function private.grade(uuid, uuid, int) from public;
revoke all on function public.save_quiz(uuid, int[]), public.my_grade(uuid) from public, anon;
grant execute on function public.save_quiz(uuid, int[]), public.my_grade(uuid) to authenticated;
