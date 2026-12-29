import type { Quiz } from "./types";

/** Choix « écrire un nom » dans la liste des formateurs. */
export const NEW_INSTRUCTOR = "new";

/** Fichier d'une formation complète. `slug` : son adresse, tirée du titre si elle manque. `video` (MP4) et `pdf` : les fichiers en base64, envoyés à part au stockage. */
export type CourseFile = {
  title: string; slug?: string; category: string; summary: string; description: string; objectives: string[]; skills: string[]; prerequisites: string; level: string; language: string; hours: number;
  modules: { title: string; lessons: { title: string; body: string; quiz: Quiz[]; video?: string; pdf?: string }[] }[];
  exam?: { count: number; minutes: number; pass: number; questions: { question: string; options: string[]; answer: number }[] };
};
