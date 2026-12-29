import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { supabaseEnv } from "./supabase/server";
import type { Category, Course, CourseLanguage, Filters, Level } from "./types";

const PAGE_SIZE = 9;
/** Étiquette du cache : la page admin la vide à chaque changement. */
export const CATALOG = "catalog";

export const courseColumns =
  "id, slug, title, summary, description, objectives, skills, prerequisites, level, language, hours, price_htg, is_popular, certification, published_at, category:categories(slug), instructor:instructors(name), modules(id, title, position, lessons(id, title, position, is_ready))";
type Ordered = { position: number };
export type CourseRow = {
  id: string; slug: string; title: string; summary: string; description: string; objectives: string[]; skills: string[]; prerequisites: string;
  level: Level; language: CourseLanguage; hours: number; price_htg: number; is_popular: boolean; certification: Course["certification"]; published_at: string | null;
  category: { slug: string } | null; instructor: { name: string } | null;
  modules: (Ordered & { id: string; title: string; lessons: (Ordered & { id: string; title: string; is_ready: boolean })[] })[];
};
const byPosition = (a: Ordered, b: Ordered) => a.position - b.position;

export function toCourse(row: CourseRow): Course {
  const modules = row.modules.toSorted(byPosition).map((m) => ({
    id: m.id, title: m.title, lessons: m.lessons.toSorted(byPosition).map((l) => ({ id: l.id, title: l.title, ready: l.is_ready })),
  }));
  return {
    id: row.id, slug: row.slug, title: row.title, summary: row.summary, description: row.description, objectives: row.objectives, skills: row.skills,
    prerequisites: row.prerequisites, level: row.level, language: row.language, hours: row.hours, price: row.price_htg, popular: row.is_popular,
    certification: row.certification, publishedAt: row.published_at ?? "", category: row.category?.slug ?? "", instructor: row.instructor?.name,
    modules, ready: modules.some((m) => m.lessons.some((l) => l.ready)),
  };
}

function publicClient() {
  const env = supabaseEnv();
  return env && createClient(env.url, env.key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Formations publiées. */
export const getAllCourses = unstable_cache(async (): Promise<Course[]> => {
  const supabase = publicClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("courses").select(courseColumns).eq("is_published", true).overrideTypes<CourseRow[], { merge: false }>();
  if (error) throw new Error(`Catalogue : ${error.message}`);
  return data.map(toCourse);
}, ["courses"], { tags: [CATALOG], revalidate: 300 });

export const getCategories = unstable_cache(async (): Promise<Category[]> => {
  const supabase = publicClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("categories").select("slug, name").order("position");
  if (error) throw new Error(`Catégories : ${error.message}`);
  return data;
}, ["categories"], { tags: [CATALOG], revalidate: 300 });

export const getAllSlugs = async () => (await getAllCourses()).map((c) => c.slug);
export const getCourse = async (slug: string) => (await getAllCourses()).find((c) => c.slug === slug);

export function readFilters(params: Record<string, string | string[] | undefined>): Filters {
  const get = (key: string) => String([params[key] ?? ""].flat()[0]).slice(0, 80);
  return {
    q: get("q"), category: get("category"), level: get("level"), language: get("language"),
    price: get("price"), sort: get("sort"), page: Math.max(1, Math.trunc(Number(get("page"))) || 1),
  };
}

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// « l'anglais » ou « la comptabilité » : l'article ne compte pas dans la recherche.
const ARTICLES = new Set(["l", "d", "le", "la", "les", "un", "une", "des", "du", "de", "the", "a"]);

export async function findCourses(f: Filters) {
  const words = plain(f.q).split(/[\s'’]+/).filter((w) => w && !ARTICLES.has(w));
  const priceOk = (c: Course) =>
    !f.price || (f.price === "free" ? c.price === 0 : f.price === "paid" ? c.price > 0 : c.price <= Number(f.price));
  const found = (await getAllCourses())
    .filter((c) => {
      const text = plain(`${c.title} ${c.summary}`);
      return words.every((w) => text.includes(w)) && (!f.category || c.category === f.category)
        && (!f.level || c.level === f.level) && (!f.language || c.language === f.language) && priceOk(c);
    })
    .sort((a, b) =>
      (f.sort === "recent" ? 0 : Number(b.ready) - Number(a.ready) || Number(b.popular) - Number(a.popular)) || b.publishedAt.localeCompare(a.publishedAt));
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(f.page, pages);
  return { courses: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: found.length, page, pages };
}
