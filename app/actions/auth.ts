"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

function assertSupabaseConfigured() {
  const { url, key } = getSupabasePublicConfig();
  if (!url || !key || url.includes("your-project") || key.includes("your-anon-key")) {
    redirect("/login?error=Supabase no esta configurado en .env.local");
  }
}

export async function loginAction(formData: FormData) {
  assertSupabaseConfigured();
  const supabase = await createClient();
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  let error: { message: string } | null = null;
  try {
    ({ error } = await supabase.auth.signInWithPassword({ email, password }));
  } catch {
    redirect("/login?error=No se pudo conectar con Supabase");
  }
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  await supabase.from("profiles").update({ last_access_at: new Date().toISOString() }).eq("email", email);
  redirect("/dashboard");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function resetPasswordAction(formData: FormData) {
  assertSupabaseConfigured();
  const supabase = await createClient();
  const email = String(formData.get("email") || "");
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }
  redirect("/login?message=Enlace de recuperacion enviado. Revisa tu correo.");
}
