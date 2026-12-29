import type { DepartmentSlug } from "./types";

/** `categories` : les formations de ces catégories paraissent sur la page du département. */
export const departments: { slug: DepartmentSlug; name: string; categories: string[] }[] = [
  { slug: "academy", name: "AD Academy", categories: ["langues", "sciences", "metiers"] },
  { slug: "developers", name: "AD Developers", categories: ["technologie"] },
  { slug: "ai-lab", name: "AD AI Lab", categories: ["technologie"] },
  { slug: "innovation", name: "AD Innovation", categories: ["business"] },
  { slug: "creative", name: "AD Creative", categories: ["design"] },
  { slug: "community", name: "AD Community", categories: ["leadership"] },
];
