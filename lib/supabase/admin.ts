import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./server";

/** Serveur uniquement : cette clé ignore les règles RLS. Réservée à la confirmation des paiements. */
export function getAdmin() {
  const env = supabaseEnv();
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  return env && secret ? createClient(env.url, secret, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
