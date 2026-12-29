import type { CategorySlug, DepartmentSlug } from "../types";

export const categories: CategorySlug[] = ["technologie", "business", "design", "langues", "sciences", "metiers", "leadership"];

/** `courses` : formations montrées sur la page du département. */
export const departments: { slug: DepartmentSlug; name: string; courses: string[] }[] = [
  { slug: "academy", name: "AD Academy", courses: ["bureautique-debutants", "anglais-professionnel", "mathematiques-ns4"] },
  { slug: "developers", name: "AD Developers", courses: ["introduction-programmation", "cybersecurite-quotidien"] },
  { slug: "ai-lab", name: "AD AI Lab", courses: ["introduction-programmation"] },
  { slug: "innovation", name: "AD Innovation", courses: ["gestion-de-projet", "comptabilite-base"] },
  { slug: "creative", name: "AD Creative", courses: ["design-graphique"] },
  { slug: "community", name: "AD Community", courses: ["diriger-equipe", "ekri-kreyol"] },
];
