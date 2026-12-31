import { notFound } from "next/navigation";
import { cache } from "react";
import { getSession } from "./supabase/server";

export type Role = "super_admin" | "admin" | "academic" | "instructor";
export type Client = NonNullable<Awaited<ReturnType<typeof getSession>>>["supabase"];

/** Session d'une personne qui a au moins un rôle, sinon null. La base vérifie aussi chaque lecture et chaque modification. */
export const getTeam = cache(async () => {
  const session = await getSession();
  if (!session) return null;
  const { data } = await session.supabase.from("user_roles").select("role").eq("user_id", session.id);
  const roles = (data ?? []).map((row) => row.role as Role);
  return roles.length ? { ...session, roles } : null;
});

/** Administration : tout le monde dans l'équipe, sauf les formateurs. */
export async function getStaff() {
  const team = await getTeam();
  return team?.roles.some((role) => role !== "instructor") ? team : null;
}

/** Même chose pour une page : elle reste introuvable pour les autres. */
export async function requireStaff() {
  const staff = await getStaff();
  if (!staff) notFound();
  return staff.supabase;
}

export const getInstructor = cache(async () => {
  const team = await getTeam();
  if (!team?.roles.includes("instructor")) return null;
  const { data } = await team.supabase.from("instructors").select("id").eq("user_id", team.id).maybeSingle();
  return data && { db: team.supabase, id: data.id as string };
});

/** Accès d'une page partagée par les deux espaces. `owner` : le formateur, qui ne voit que ses cours. */
export type Editor = { db: Client; base: string; owner?: string };
export async function requireEditor(lang: string, area: "admin" | "formateur"): Promise<Editor> {
  const base = `/${lang}/${area}`;
  if (area === "admin") return { db: await requireStaff(), base };
  const instructor = await getInstructor();
  if (!instructor) notFound();
  return { db: instructor.db, base, owner: instructor.id };
}

const sizes = { day: { dateStyle: "medium" }, long: { dateStyle: "long" } } as const;
export const providers = { moncash: "MonCash", natcash: "NatCash", card: "Carte", bank_transfer: "Virement" };
export const formatDate = (date: string, size: keyof typeof sizes = "day") => new Date(date).toLocaleDateString("fr-FR", { ...sizes[size], timeZone: "America/Port-au-Prince" });

/** Modules sans aucune vidéo, dans une formation qui a déjà des leçons. */
export const withoutVideo = (modules: { lessons: { content: { video_path: string | null } | null }[] }[]) => modules.filter((m) => m.lessons.length > 0 && m.lessons.every((l) => !l.content?.video_path)).length;
