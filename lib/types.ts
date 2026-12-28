export type CategorySlug = "technologie" | "business" | "design" | "langues" | "sciences" | "metiers" | "leadership";
export type DepartmentSlug = "academy" | "developers" | "ai-lab" | "innovation" | "creative" | "community";
export type Level = "beginner" | "intermediate" | "advanced";
export type CourseLanguage = "fr" | "ht" | "en";

export type Quiz = { question: string; options: string[]; answer: number; explanation: string };
export type Lesson = { id: string; title: string; text?: string[]; video?: string; pdf?: string; quiz?: Quiz };
export type Module = { title: string; lessons: Lesson[] };

export type Course = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: CategorySlug;
  level: Level;
  language: CourseLanguage;
  hours: number;
  /** En gourdes. 0 = gratuit. */
  price: number;
  popular?: boolean;
  publishedAt: string;
  image?: string;
  instructor?: string;
  objectives: string[];
  skills: string[];
  prerequisites: string;
  certification: "exam" | "progress";
  modules: Module[];
};

export type Filters = { q: string; category: string; level: string; language: string; price: string; sort: string; page: number };
