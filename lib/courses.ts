import { demoCourses } from "./demo/courses";
import type { Course, Filters } from "./types";

// Seul point d'accès aux formations : à l'étape 4, ces fonctions liront Supabase.
const PAGE_SIZE = 9;
const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const getAllCourses = () => demoCourses;
export const getAllSlugs = () => demoCourses.map((c) => c.slug);
export const countCourses = () => demoCourses.length;
export const getCourse = (slug: string) => demoCourses.find((c) => c.slug === slug);
export const getEnrolledCourses = () => demoCourses.filter((c) => c.price === 0 && c.modules.length > 0);

export function readFilters(params: Record<string, string | string[] | undefined>): Filters {
  const get = (key: string) => String([params[key] ?? ""].flat()[0]).slice(0, 80);
  return {
    q: get("q"), category: get("category"), level: get("level"), language: get("language"),
    price: get("price"), sort: get("sort"), page: Math.max(1, Math.trunc(Number(get("page"))) || 1),
  };
}

// « l'anglais » ou « la comptabilité » : l'article ne compte pas dans la recherche.
const ARTICLES = new Set(["l", "d", "le", "la", "les", "un", "une", "des", "du", "de", "the", "a"]);

export function findCourses(f: Filters) {
  const words = plain(f.q).split(/[\s'’]+/).filter((w) => w && !ARTICLES.has(w));
  const priceOk = (c: Course) =>
    !f.price || (f.price === "free" ? c.price === 0 : f.price === "paid" ? c.price > 0 : c.price <= Number(f.price));
  const found = demoCourses
    .filter((c) => {
      const text = plain(`${c.title} ${c.summary}`);
      return words.every((w) => text.includes(w)) && (!f.category || c.category === f.category)
        && (!f.level || c.level === f.level) && (!f.language || c.language === f.language) && priceOk(c);
    })
    .sort((a, b) =>
      (f.sort === "recent" ? 0 : Number(b.popular ?? false) - Number(a.popular ?? false)) || b.publishedAt.localeCompare(a.publishedAt));
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(f.page, pages);
  return { courses: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: found.length, page, pages };
}
