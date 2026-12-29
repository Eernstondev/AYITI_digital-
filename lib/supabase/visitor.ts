import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./server";

/** Client sans session : il ne voit que ce que la base montre à tout le monde. */
export function getVisitor() {
  const env = supabaseEnv();
  return env && createClient(env.url, env.key, { auth: { persistSession: false, autoRefreshToken: false } });
}
