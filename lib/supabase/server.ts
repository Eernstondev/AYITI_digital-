import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Adresse et clé publique du projet. L'adresse est réduite à son origine, même si elle a été copiée avec /rest/v1. */
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  return url && key ? { url: new URL(url).origin, key } : null;
}

/** Client lié à la session du visiteur : les règles RLS de la base s'appliquent. */
export async function getSupabase() {
  const store = await cookies();
  const env = supabaseEnv();
  if (!env) return null;
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Une page ne peut pas écrire de cookie : proxy.ts renouvelle déjà la session.
        }
      },
    },
  });
}

/** Compte connecté, vérifié par la signature du jeton. */
export async function getSession() {
  const supabase = await getSupabase();
  const claims = (await supabase?.auth.getClaims())?.data?.claims;
  return supabase && claims ? { supabase, id: claims.sub, email: claims.email ?? "" } : null;
}
