# AYITI DIGITAL

Site institutionnel et plateforme de formation. Next.js 16, React 19, TypeScript, Tailwind CSS 4 et Supabase.

## Lancer le site

Il faut Node.js 20.9 ou plus récent.

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000. Autres commandes : `npm run build`, `npm start`, `npm run lint`.

| Adresse | Écran |
| --- | --- |
| `/fr` | Accueil |
| `/fr/formations` | Catalogue |
| `/fr/departements/academy` | Page d'un département |
| `/fr/espace` | Espace étudiant |
| `/fr/espace/cours/bureautique-debutants` | Lecteur de cours |
| `/fr/admin` | Administration |

Remplacer `fr` par `ht` ou `en` pour changer de langue.

## État du projet

**Étape 1 terminée : interfaces avec données d'exemple.** Rien n'est encore relié à Supabase.

- Fonctionne : navigation, 3 langues, recherche, filtres, tri, pagination, lecteur de cours, quiz, progression gardée dans le navigateur.
- Démonstration seulement : comptes, contact, paiements et administration. Rien n'est envoyé ni enregistré.
- **`/admin` et `/espace` ne sont pas protégés.** Ne pas mettre en ligne de vraies données avant l'étape 3.

## Organisation

| Dossier | Contenu |
| --- | --- |
| `app/[lang]/(site)` | Pages publiques |
| `app/[lang]/espace` | Espace étudiant |
| `app/[lang]/admin` | Administration |
| `components` | Composants réutilisables |
| `messages` | Textes en français, créole et anglais |
| `lib/courses.ts` | Seul accès aux formations, à relier à Supabase |
| `lib/demo` | Données d'exemple, à supprimer à l'étape 4 |
| `lib/site.ts` | Photo d'accueil, réseaux sociaux, année |
| `supabase/migrations` | Base de données |

## Ajouter une photo à l'accueil (facultatif)

1. Placer la photo dans `public/images/hero.jpg` (environ 1600 px de large).
2. Dans `lib/site.ts`, écrire `heroImage: "/images/hero.jpg"`.

## Ce que Supabase remplace

| Prévu avec Django | Avec Supabase |
| --- | --- |
| Django Authentication | Supabase Auth |
| Permissions Django | Rôles (`user_roles`) et Row Level Security |
| REST Framework | API générée par Supabase |
| Logique métier | Fonctions SQL et routes serveur Next.js |
| Stockage S3 | Supabase Storage |

## Installer la base (étape 2)

1. Créer un projet sur Supabase.
2. Exécuter `supabase/migrations/20261228000000_init.sql` dans SQL Editor, ou :

```bash
npx supabase login
npx supabase init
npx supabase link --project-ref VOTRE_PROJET
npx supabase db push
```

3. Copier `.env.example` vers `.env.local` et le remplir.
4. Après avoir créé votre compte, devenir super administrateur dans SQL Editor :

```sql
insert into public.user_roles (user_id, role)
select id, 'super_admin' from auth.users where email = 'VOTRE_EMAIL';
```
