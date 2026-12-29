import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import { type Client, getTeam } from "./admin";
import { CATALOG } from "./courses";

export type Result = { ok: true; id?: string } | { ok: false; error: string };
type Answer = { error: { code?: string; message: string } | null; data?: unknown };

export const fail = (error: string): Result => ({ ok: false, error });
export const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
export const lines = (value: unknown) => text(value, 4000).split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 20);
export const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
export const pick = <T extends string>(value: unknown, allowed: readonly T[]) => allowed.find((a) => a === value) ?? allowed[0];
export const whole = (value: unknown, min: number, max: number) => { const n = Number(value); return Number.isInteger(n) && n >= min && n <= max ? n : null; };

const messages: Record<string, string> = { "23505": "Ce nom existe déjà.", "23514": "Une valeur n'est pas acceptée.", "42501": "Votre rôle ne permet pas cette action.", PGRST116: "Introuvable, ou votre rôle ne permet pas cette action." };

/** Exécute une action de l'équipe, puis met à jour le site. Ce que chaque rôle peut changer est décidé par la base. */
export async function act(run: (db: Client) => PromiseLike<Answer>, special: Record<string, string> = {}): Promise<Result> {
  const staff = await getTeam();
  if (!staff) return fail("Votre session est finie. Reconnectez-vous.");
  const { error, data } = await run(staff.supabase);
  if (error) {
    const known = { ...messages, ...special }[error.code ?? ""];
    if (!known) console.error("Admin", error.code, error.message);
    return fail(known ?? "Un problème est survenu. Réessayez.");
  }
  updateTag(CATALOG);
  revalidatePath("/[lang]/admin", "layout");
  revalidatePath("/[lang]/formateur", "layout");
  return { ok: true, id: (data as { id?: string } | null)?.id };
}
