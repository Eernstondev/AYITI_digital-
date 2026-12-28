import type { Course } from "../types";
import { officeModules } from "./office-lessons";

const lessons = (prefix: string, titles: string[]) => titles.map((title, i) => ({ id: `${prefix}-${i + 1}`, title }));

/** Formations d'exemple. Les prix et les durées ne sont pas des offres réelles. */
export const demoCourses: Course[] = [
  {
    slug: "anglais-professionnel", title: "Anglais professionnel", category: "langues", level: "intermediate", language: "en", hours: 24, price: 1000, popular: true, publishedAt: "2026-12-10",
    summary: "Parler et écrire en anglais au travail.",
    description: "Prenez la parole en réunion, écrivez des e-mails clairs et préparez un entretien d'embauche en anglais.",
    objectives: ["Se présenter et présenter son travail", "Écrire un e-mail professionnel", "Répondre aux questions d'un entretien"],
    skills: ["Expression orale", "Rédaction professionnelle"], prerequisites: "Comprendre des phrases simples en anglais.", certification: "exam",
    modules: [
      { title: "Se présenter", lessons: lessons("ang-a", ["Parler de son métier", "Décrire son entreprise"]) },
      { title: "Écrire au travail", lessons: lessons("ang-b", ["L'e-mail professionnel", "Demander et confirmer"]) },
      { title: "L'entretien", lessons: lessons("ang-c", ["Les questions fréquentes", "Simulation d'entretien"]) },
    ],
  },
  {
    slug: "gestion-de-projet", title: "Gestion de projet", category: "business", level: "beginner", language: "fr", hours: 18, price: 1250, popular: true, publishedAt: "2026-12-05",
    summary: "Planifier un projet et le mener à terme.",
    description: "Apprenez à définir un objectif, à répartir le travail, à suivre un budget et à gérer les imprévus.",
    objectives: ["Définir un objectif et un délai", "Construire un planning", "Suivre un budget"],
    skills: ["Planification", "Suivi budgétaire", "Travail en équipe"], prerequisites: "Aucun.", certification: "exam",
    modules: [
      { title: "Préparer", lessons: lessons("pro-a", ["Définir l'objectif", "Identifier les risques"]) },
      { title: "Planifier", lessons: lessons("pro-b", ["Découper le travail", "Faire le planning et le budget"]) },
      { title: "Suivre", lessons: lessons("pro-c", ["Animer un point d'équipe", "Clôturer le projet"]) },
    ],
  },
  {
    slug: "design-graphique", title: "Design graphique", category: "design", level: "beginner", language: "fr", hours: 20, price: 900, popular: true, publishedAt: "2026-11-28",
    summary: "Créer des affiches et des visuels efficaces.",
    description: "Comprenez la couleur, la typographie et la composition, puis créez une affiche et des visuels pour les réseaux sociaux.",
    objectives: ["Choisir des couleurs et des polices", "Composer une affiche lisible", "Préparer un fichier pour l'impression"],
    skills: ["Composition", "Typographie", "Création de visuels"], prerequisites: "Savoir utiliser un téléphone ou un ordinateur.", certification: "progress",
    modules: [
      { title: "Les bases", lessons: lessons("des-a", ["La couleur", "La typographie", "La composition"]) },
      { title: "Projets", lessons: lessons("des-b", ["Créer une affiche", "Créer un visuel pour les réseaux"]) },
    ],
  },
  {
    slug: "introduction-programmation", title: "Introduction à la programmation", category: "technologie", level: "beginner", language: "fr", hours: 30, price: 1500, popular: true, publishedAt: "2026-12-15",
    summary: "Écrire ses premiers programmes en Python.",
    description: "Découvrez les variables, les conditions, les boucles et les fonctions, puis réalisez un petit programme utile.",
    objectives: ["Comprendre la logique d'un programme", "Écrire et corriger du code Python", "Réaliser un projet simple"],
    skills: ["Python", "Résolution de problèmes"], prerequisites: "Savoir utiliser un navigateur internet.", certification: "exam",
    modules: [
      { title: "Premiers pas", lessons: lessons("prg-a", ["Qu'est-ce qu'un programme ?", "Variables et calculs"]) },
      { title: "La logique", lessons: lessons("prg-b", ["Les conditions", "Les boucles", "Les fonctions"]) },
      { title: "Projet", lessons: lessons("prg-c", ["Créer un convertisseur HTG / USD"]) },
    ],
  },
  {
    slug: "bureautique-debutants", title: "Bureautique pour débutants", category: "technologie", level: "beginner", language: "fr", hours: 1, price: 0, publishedAt: "2026-12-20",
    summary: "Fichiers, lettre et budget depuis un téléphone.",
    description: "Apprenez à ranger vos fichiers, à écrire une lettre et à créer un budget qui se calcule seul. Un téléphone suffit.",
    objectives: ["Ranger et retrouver un fichier", "Écrire une lettre propre", "Créer un budget avec une formule"],
    skills: ["Gestion de fichiers", "Traitement de texte", "Tableur"], prerequisites: "Aucun.", certification: "progress", modules: officeModules,
  },
  ...([
    ["cybersecurite-quotidien", "Cybersécurité au quotidien", "technologie", "beginner", "fr", 8, 500, "2026-11-20", "Protéger ses comptes et repérer les arnaques."],
    ["comptabilite-base", "Comptabilité de base", "business", "beginner", "fr", 16, 1000, "2026-11-12", "Tenir les comptes d'une petite entreprise."],
    ["ekri-kreyol", "Ekri kreyòl kòrèkteman", "langues", "beginner", "ht", 10, 0, "2026-11-05", "Aprann règ òtograf kreyòl ayisyen an."],
    ["mathematiques-ns4", "Mathématiques NS4", "sciences", "advanced", "fr", 40, 750, "2026-10-30", "Réviser les chapitres clés avant l'examen."],
    ["patisserie-initiation", "Initiation à la pâtisserie", "metiers", "beginner", "ht", 14, 850, "2026-10-22", "Pâtes, crèmes et gâteaux de base."],
    ["couture-premiers-modeles", "Couture : premiers modèles", "metiers", "intermediate", "ht", 22, 950, "2026-10-15", "Prendre les mesures et coudre une jupe."],
    ["diriger-equipe", "Diriger une équipe", "leadership", "intermediate", "fr", 12, 1100, "2026-10-08", "Motiver, déléguer et résoudre un conflit."],
  ] as const).map(([slug, title, category, level, language, hours, price, publishedAt, summary]): Course => ({
    slug, title, category, level, language, hours, price, publishedAt, summary,
    description: summary, objectives: [summary], skills: [title], prerequisites: "À préciser.", certification: "progress", modules: [],
  })),
];
