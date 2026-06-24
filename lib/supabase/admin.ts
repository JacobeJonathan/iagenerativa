import { createClient } from "@supabase/supabase-js";
import {
  getSupabasePublicConfig,
  getSupabaseSecretKey,
} from "@/lib/supabase/config";

export function createAdminClient() {
  const { url } = getSupabasePublicConfig();
  const key = getSupabaseSecretKey();
  if (!url || !key) throw new Error("Falta configurar Supabase administrativo.");
  return createClient(url, key, { auth: { persistSession: false } });
}
