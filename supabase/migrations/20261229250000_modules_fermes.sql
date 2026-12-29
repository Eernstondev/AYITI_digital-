-- Un module s'ouvre quand les leçons obligatoires et prêtes des modules précédents sont finies.
-- Une leçon déjà finie reste ouverte, même si une leçon est ajoutée plus tôt dans la formation.
create function private.lesson_open(p_lesson uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.lessons l join public.modules m on m.id = l.module_id
    where l.id = p_lesson and private.can_learn(m.course_id) and (
      exists (select 1 from public.lesson_progress d where d.lesson_id = l.id and d.user_id = (select auth.uid()) and d.completed_at is not null)
      or not exists (
        select 1 from public.lessons b join public.modules n on n.id = b.module_id
        where n.course_id = m.course_id and n.position < m.position and b.is_required and b.is_ready and not exists (
          select 1 from public.lesson_progress p where p.lesson_id = b.id and p.user_id = (select auth.uid()) and p.completed_at is not null))));
$$;
create function private.lesson_file_open(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.lesson_open(case when split_part(p_name, '/', 1) ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then split_part(p_name, '/', 1)::uuid end);
$$;
revoke all on function private.lesson_open(uuid), private.lesson_file_open(text) from public;
grant execute on function private.lesson_open(uuid), private.lesson_file_open(text) to authenticated;

alter policy "contenu: lecture" on public.lesson_contents
  using (private.lesson_open(lesson_id) or private.can_edit_course(private.course_of_lesson(lesson_id)));
alter policy "progression: ajout" on public.lesson_progress with check (user_id = (select auth.uid()) and private.lesson_open(lesson_id));
alter policy "progression: modification" on public.lesson_progress with check (user_id = (select auth.uid()) and private.lesson_open(lesson_id));
alter policy "ayd: lire un fichier de lecon" on storage.objects
  using (bucket_id = 'lessons' and (private.lesson_file_open(name) or private.can_edit_course(private.lesson_course_from_path(name))));
