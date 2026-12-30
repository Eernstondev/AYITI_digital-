import type { Lang } from "./langs";

export type DepartmentSlug = "academy" | "developers" | "ai-lab" | "innovation" | "creative" | "community";
export type Level = "beginner" | "intermediate" | "advanced";
export type CourseLanguage = "fr" | "ht" | "en";
export type Category = { slug: string; name: { fr: string } & Partial<Record<Lang, string>> };

export type Quiz = { question: string; options: string[]; answer: number; explanation: string };
/** `ready` : la leçon a déjà un contenu. */
export type Lesson = { id: string; title: string; ready: boolean };
export type Module = { id: string; title: string; lessons: Lesson[] };

export type Course = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  level: Level;
  language: CourseLanguage;
  hours: number;
  /** En gourdes. 0 = gratuit. */
  price: number;
  popular: boolean;
  publishedAt: string;
  instructor?: string;
  objectives: string[];
  skills: string[];
  prerequisites: string;
  certification: "exam" | "progress";
  /** Poids de chaque partie dans la note finale. Vide : seul l'examen compte. */
  grading: Grading | null;
  passPercent: number;
  modules: Module[];
  /** Au moins une leçon est prête : la formation peut être achetée ou commencée. */
  ready: boolean;
};

export type Filters = { q: string; category: string; level: string; language: string; price: string; sort: string; page: number };

export const gradeParts = ["quiz", "exercise", "project", "exam"] as const;
export type Grading = Record<(typeof gradeParts)[number], number>;
