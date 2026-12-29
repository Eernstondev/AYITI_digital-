import { notFound } from "next/navigation";
import { cache } from "react";
import { getSession } from "./supabase/server";

/** Session d'un membre de l'équipe, sinon null. La base vérifie aussi chaque lecture et chaque modification. */
export const getStaff = cache(async () => {
  const session = await getSession();
  if (!session) return null;
  const { data } = await session.supabase.from("user_roles").select("role").eq("user_id", session.id).in("role", ["super_admin", "admin", "academic"]);
  return data?.length ? session : null;
});

/** Même chose pour une page : elle reste introuvable pour les autres. */
export async function requireStaff() {
  const staff = await getStaff();
  if (!staff) notFound();
  return staff.supabase;
}

const sizes = { day: { dateStyle: "medium" }, long: { dateStyle: "long" } } as const;
export const providers = { moncash: "MonCash", natcash: "NatCash", card: "Carte", bank_transfer: "Virement" };
export const formatDate = (date: string, size: keyof typeof sizes = "day") => new Date(date).toLocaleDateString("fr-FR", { ...sizes[size], timeZone: "America/Port-au-Prince" });
