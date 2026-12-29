import type { CategorySlug, DepartmentSlug } from "../types";

export const categories: CategorySlug[] = ["technologie", "business", "design", "langues", "sciences", "metiers", "leadership"];

/** `tint` : couleur du département. `courses` : formations montrées sur sa page. */
export const departments: { slug: DepartmentSlug; name: string; tint: string; courses: string[] }[] = [
  { slug: "academy", name: "AD Academy", tint: "bg-[#dfe9fd]", courses: ["bureautique-debutants", "anglais-professionnel", "mathematiques-ns4"] },
  { slug: "developers", name: "AD Developers", tint: "bg-[#e6e3fa]", courses: ["introduction-programmation", "cybersecurite-quotidien"] },
  { slug: "ai-lab", name: "AD AI Lab", tint: "bg-[#d8efee]", courses: ["introduction-programmation"] },
  { slug: "innovation", name: "AD Innovation", tint: "bg-[#ffedc2]", courses: ["gestion-de-projet", "comptabilite-base"] },
  { slug: "creative", name: "AD Creative", tint: "bg-[#fde2da]", courses: ["design-graphique"] },
  { slug: "community", name: "AD Community", tint: "bg-[#dcf0df]", courses: ["diriger-equipe", "ekri-kreyol"] },
];
