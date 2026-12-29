import type { Quiz } from "./types";

/** Fichier d'une formation complète. `slug` : son adresse, tirée du titre si elle manque. `pdf` : le fichier en base64, envoyé à part au stockage. */
export type CourseFile = {
  title: string; slug?: string; category: string; summary: string; description: string; objectives: string[]; skills: string[]; prerequisites: string; level: string; language: string; hours: number;
  modules: { title: string; lessons: { title: string; body: string; quiz: Quiz[]; pdf?: string }[] }[];
  exam?: { count: number; minutes: number; pass: number; questions: { question: string; options: string[]; answer: number }[] };
};
