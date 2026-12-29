-- Un formateur peut ajouter un examen à son cours : l'enregistrer le rend nécessaire pour le certificat.
create or replace function public.save_exam(p_course uuid, p_count int, p_minutes int, p_pass int, p_strict boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_edit_course(p_course) then raise exception 'FORBIDDEN' using errcode = '42501'; end if;
  update public.courses set certification = 'exam', exam_count = p_count, exam_minutes = p_minutes, pass_percent = p_pass, exam_strict = p_strict where id = p_course;
end;
$$;
