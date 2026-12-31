import type { MetadataRoute } from "next";
import { getAllSlugs } from "@/lib/courses";
import { departments } from "@/lib/departments";
import { getEvents } from "@/lib/events";
import { langs } from "@/lib/langs";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;

/** Pages publiques, dans les trois langues. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, events] = await Promise.all([getAllSlugs(), getEvents()]);
  const paths = ["", "/formations", "/parcours", "/departements", "/a-propos", "/contact", "/certificat", "/conditions", "/confidentialite",
    ...departments.map((d) => `/departements/${d.slug}`), ...courses.map((slug) => `/formations/${slug}`), ...events.map((e) => `/evenements/${e.slug}`)];
  return paths.map((path) => ({ url: `${siteUrl}/fr${path}`, alternates: { languages: Object.fromEntries(langs.map((lang) => [lang, `${siteUrl}/${lang}${path}`])) } }));
}
