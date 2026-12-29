-- Catalogue de départ : les formations d'exemple du site. Prix et durées à remplacer par les vrais.
-- Peut être relancé sans créer de doublon.

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'anglais-professionnel', 'Anglais professionnel', 'Parler et écrire en anglais au travail.',
    'Prenez la parole en réunion, écrivez des e-mails clairs et préparez un entretien d''embauche en anglais.',
    array['Se présenter et présenter son travail', 'Écrire un e-mail professionnel', 'Répondre aux questions d''un entretien'], array['Expression orale', 'Rédaction professionnelle'], 'Comprendre des phrases simples en anglais.',
    'intermediate', 'en', 24, 1000, true, 'exam', true, '2026-12-10'
  from public.categories where slug = 'langues'
  on conflict (slug) do nothing returning id
), m as (
  insert into public.modules (course_id, title, position)
  select c.id, v.title, v.position from c, (values ('Se présenter', 1), ('Écrire au travail', 2), ('L''entretien', 3)) v (title, position)
  returning id, position
), l as (
  insert into public.lessons (module_id, title, position)
  select m.id, v.title, v.position from m join (values
    (1, 'Parler de son métier', 1),
    (1, 'Décrire son entreprise', 2),
    (2, 'L''e-mail professionnel', 1),
    (2, 'Demander et confirmer', 2),
    (3, 'Les questions fréquentes', 1),
    (3, 'Simulation d''entretien', 2)
  ) v (module, title, position) on v.module = m.position
  returning id, title
)
select count(*) from l;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'gestion-de-projet', 'Gestion de projet', 'Planifier un projet et le mener à terme.',
    'Apprenez à définir un objectif, à répartir le travail, à suivre un budget et à gérer les imprévus.',
    array['Définir un objectif et un délai', 'Construire un planning', 'Suivre un budget'], array['Planification', 'Suivi budgétaire', 'Travail en équipe'], 'Aucun.',
    'beginner', 'fr', 18, 1250, true, 'exam', true, '2026-12-05'
  from public.categories where slug = 'business'
  on conflict (slug) do nothing returning id
), m as (
  insert into public.modules (course_id, title, position)
  select c.id, v.title, v.position from c, (values ('Préparer', 1), ('Planifier', 2), ('Suivre', 3)) v (title, position)
  returning id, position
), l as (
  insert into public.lessons (module_id, title, position)
  select m.id, v.title, v.position from m join (values
    (1, 'Définir l''objectif', 1),
    (1, 'Identifier les risques', 2),
    (2, 'Découper le travail', 1),
    (2, 'Faire le planning et le budget', 2),
    (3, 'Animer un point d''équipe', 1),
    (3, 'Clôturer le projet', 2)
  ) v (module, title, position) on v.module = m.position
  returning id, title
)
select count(*) from l;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'design-graphique', 'Design graphique', 'Créer des affiches et des visuels efficaces.',
    'Comprenez la couleur, la typographie et la composition, puis créez une affiche et des visuels pour les réseaux sociaux.',
    array['Choisir des couleurs et des polices', 'Composer une affiche lisible', 'Préparer un fichier pour l''impression'], array['Composition', 'Typographie', 'Création de visuels'], 'Savoir utiliser un téléphone ou un ordinateur.',
    'beginner', 'fr', 20, 900, true, 'progress', true, '2026-11-28'
  from public.categories where slug = 'design'
  on conflict (slug) do nothing returning id
), m as (
  insert into public.modules (course_id, title, position)
  select c.id, v.title, v.position from c, (values ('Les bases', 1), ('Projets', 2)) v (title, position)
  returning id, position
), l as (
  insert into public.lessons (module_id, title, position)
  select m.id, v.title, v.position from m join (values
    (1, 'La couleur', 1),
    (1, 'La typographie', 2),
    (1, 'La composition', 3),
    (2, 'Créer une affiche', 1),
    (2, 'Créer un visuel pour les réseaux', 2)
  ) v (module, title, position) on v.module = m.position
  returning id, title
)
select count(*) from l;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'introduction-programmation', 'Introduction à la programmation', 'Écrire ses premiers programmes en Python.',
    'Découvrez les variables, les conditions, les boucles et les fonctions, puis réalisez un petit programme utile.',
    array['Comprendre la logique d''un programme', 'Écrire et corriger du code Python', 'Réaliser un projet simple'], array['Python', 'Résolution de problèmes'], 'Savoir utiliser un navigateur internet.',
    'beginner', 'fr', 30, 1500, true, 'exam', true, '2026-12-15'
  from public.categories where slug = 'technologie'
  on conflict (slug) do nothing returning id
), m as (
  insert into public.modules (course_id, title, position)
  select c.id, v.title, v.position from c, (values ('Premiers pas', 1), ('La logique', 2), ('Projet', 3)) v (title, position)
  returning id, position
), l as (
  insert into public.lessons (module_id, title, position)
  select m.id, v.title, v.position from m join (values
    (1, 'Qu''est-ce qu''un programme ?', 1),
    (1, 'Variables et calculs', 2),
    (2, 'Les conditions', 1),
    (2, 'Les boucles', 2),
    (2, 'Les fonctions', 3),
    (3, 'Créer un convertisseur HTG / USD', 1)
  ) v (module, title, position) on v.module = m.position
  returning id, title
)
select count(*) from l;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'bureautique-debutants', 'Bureautique pour débutants', 'Fichiers, lettre et budget depuis un téléphone.',
    'Apprenez à ranger vos fichiers, à écrire une lettre et à créer un budget qui se calcule seul. Un téléphone suffit.',
    array['Ranger et retrouver un fichier', 'Écrire une lettre propre', 'Créer un budget avec une formule'], array['Gestion de fichiers', 'Traitement de texte', 'Tableur'], 'Aucun.',
    'beginner', 'fr', 1, 0, false, 'progress', true, '2026-12-20'
  from public.categories where slug = 'technologie'
  on conflict (slug) do nothing returning id
), m as (
  insert into public.modules (course_id, title, position)
  select c.id, v.title, v.position from c, (values ('Les fichiers', 1), ('Les documents', 2)) v (title, position)
  returning id, position
), l as (
  insert into public.lessons (module_id, title, position)
  select m.id, v.title, v.position from m join (values
    (1, 'Fichier ou dossier ?', 1),
    (1, 'Retrouver un fichier', 2),
    (2, 'Écrire une lettre', 1),
    (2, 'Un budget qui se calcule seul', 2)
  ) v (module, title, position) on v.module = m.position
  returning id, title
)
insert into public.lesson_contents (lesson_id, body, quiz)
select l.id, v.body, v.quiz::jsonb from l join (values
  ('Fichier ou dossier ?', 'Un fichier contient une seule chose : une photo, une lettre ou une chanson. Un dossier contient plusieurs fichiers, comme une chemise en carton qui garde vos papiers.

Donnez à chaque fichier un nom qui dit ce qu''il contient. « CV Marie 2027 » se retrouve plus vite que « Document 14 ».', '[{"question":"Où rangez-vous plusieurs lettres ensemble ?","options":["Dans un fichier","Dans un dossier","Dans une photo"],"answer":1,"explanation":"Le dossier sert à regrouper plusieurs fichiers."}]'),
  ('Retrouver un fichier', 'Sur Android, ouvrez l''application Files. Sur iPhone, ouvrez Fichiers. Touchez la loupe et écrivez un mot du nom du fichier.

Si vous venez de télécharger le document, regardez d''abord dans « Téléchargements » : c''est là que le téléphone le place le plus souvent.', '[]'),
  ('Écrire une lettre', 'Une lettre comporte votre nom, la date, le nom du destinataire, l''objet, le message et votre signature.

Écrivez d''abord tout le texte. Occupez-vous ensuite de la mise en forme : une seule police, une taille de 11 ou 12, et une ligne vide entre les paragraphes.', '[{"question":"À quoi sert l''objet d''une lettre ?","options":["À signer la lettre","À donner la date","À dire en une ligne le sujet de la lettre"],"answer":2,"explanation":"Le lecteur sait tout de suite pourquoi vous écrivez."}]'),
  ('Un budget qui se calcule seul', 'Dans un tableur, chaque case a une adresse. La case de la colonne B, ligne 2, s''appelle B2.

Écrivez vos dépenses de B2 à B5. Dans la case B6, écrivez =SUM(B2:B5). Sur certains téléphones en français, la formule s''écrit =SOMME(B2:B5).

Changez une dépense : le total change tout de suite.', '[{"question":"Que fait =SUM(B2:B5) ?","options":["Elle additionne les cases B2 à B5","Elle additionne seulement B2 et B5","Elle efface les cases"],"answer":0,"explanation":"Le signe : veut dire « de B2 jusqu''à B5 »."}]')
) v (title, body, quiz) on v.title = l.title;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'cybersecurite-quotidien', 'Cybersécurité au quotidien', 'Protéger ses comptes et repérer les arnaques.',
    'Protéger ses comptes et repérer les arnaques.',
    array['Protéger ses comptes et repérer les arnaques.'], array['Cybersécurité au quotidien'], 'À préciser.',
    'beginner', 'fr', 8, 500, false, 'progress', true, '2026-11-20'
  from public.categories where slug = 'technologie'
  on conflict (slug) do nothing returning id
)
select count(*) from c;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'comptabilite-base', 'Comptabilité de base', 'Tenir les comptes d''une petite entreprise.',
    'Tenir les comptes d''une petite entreprise.',
    array['Tenir les comptes d''une petite entreprise.'], array['Comptabilité de base'], 'À préciser.',
    'beginner', 'fr', 16, 1000, false, 'progress', true, '2026-11-12'
  from public.categories where slug = 'business'
  on conflict (slug) do nothing returning id
)
select count(*) from c;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'ekri-kreyol', 'Ekri kreyòl kòrèkteman', 'Aprann règ òtograf kreyòl ayisyen an.',
    'Aprann règ òtograf kreyòl ayisyen an.',
    array['Aprann règ òtograf kreyòl ayisyen an.'], array['Ekri kreyòl kòrèkteman'], 'À préciser.',
    'beginner', 'ht', 10, 0, false, 'progress', true, '2026-11-05'
  from public.categories where slug = 'langues'
  on conflict (slug) do nothing returning id
)
select count(*) from c;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'mathematiques-ns4', 'Mathématiques NS4', 'Réviser les chapitres clés avant l''examen.',
    'Réviser les chapitres clés avant l''examen.',
    array['Réviser les chapitres clés avant l''examen.'], array['Mathématiques NS4'], 'À préciser.',
    'advanced', 'fr', 40, 750, false, 'progress', true, '2026-10-30'
  from public.categories where slug = 'sciences'
  on conflict (slug) do nothing returning id
)
select count(*) from c;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'patisserie-initiation', 'Initiation à la pâtisserie', 'Pâtes, crèmes et gâteaux de base.',
    'Pâtes, crèmes et gâteaux de base.',
    array['Pâtes, crèmes et gâteaux de base.'], array['Initiation à la pâtisserie'], 'À préciser.',
    'beginner', 'ht', 14, 850, false, 'progress', true, '2026-10-22'
  from public.categories where slug = 'metiers'
  on conflict (slug) do nothing returning id
)
select count(*) from c;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'couture-premiers-modeles', 'Couture : premiers modèles', 'Prendre les mesures et coudre une jupe.',
    'Prendre les mesures et coudre une jupe.',
    array['Prendre les mesures et coudre une jupe.'], array['Couture : premiers modèles'], 'À préciser.',
    'intermediate', 'ht', 22, 950, false, 'progress', true, '2026-10-15'
  from public.categories where slug = 'metiers'
  on conflict (slug) do nothing returning id
)
select count(*) from c;

with c as (
  insert into public.courses (category_id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, is_published, published_at)
  select id, 'diriger-equipe', 'Diriger une équipe', 'Motiver, déléguer et résoudre un conflit.',
    'Motiver, déléguer et résoudre un conflit.',
    array['Motiver, déléguer et résoudre un conflit.'], array['Diriger une équipe'], 'À préciser.',
    'intermediate', 'fr', 12, 1100, false, 'progress', true, '2026-10-08'
  from public.categories where slug = 'leadership'
  on conflict (slug) do nothing returning id
)
select count(*) from c;
