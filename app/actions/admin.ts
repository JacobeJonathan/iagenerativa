"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import type { AppRole, QueryKind } from "@/lib/types";

export async function inviteUserAction(formData: FormData) {
  const actor = await requireProfile(["administrador"]);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const role = String(formData.get("role")) as AppRole;
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { name },
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/login`,
  });
  if (error) throw new Error(error.message);
  if (data.user) {
    await admin.from("profiles").update({ name, role }).eq("id", data.user.id);
  }
  await admin.from("audit_logs").insert({
    actor_id: actor.id, action: "invite", entity_type: "user", entity_id: data.user?.id,
  });
  revalidatePath("/admin/usuarios");
}

export async function updateUserAction(formData: FormData) {
  const actor = await requireProfile(["administrador"]);
  const id = String(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("profiles").update({
    name: String(formData.get("name")),
    role: String(formData.get("role")) as AppRole,
    active: formData.get("active") === "true",
  }).eq("id", id);
  await supabase.from("audit_logs").insert({
    actor_id: actor.id, action: "update", entity_type: "user", entity_id: id,
  });
  revalidatePath("/admin/usuarios");
}

export async function sendResetAction(formData: FormData) {
  await requireProfile(["administrador"]);
  const admin = createAdminClient();
  const email = String(formData.get("email"));
  const { error } = await admin.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/login`,
  });
  if (error) throw new Error(error.message);
}

export async function saveCategoryAction(formData: FormData) {
  const actor = await requireProfile(["administrador"]);
  const supabase = await createClient();
  await supabase.from("document_categories").insert({
    name: String(formData.get("name")),
    description: String(formData.get("description") || ""),
    created_by: actor.id,
  });
  revalidatePath("/admin/documentos");
}

export async function saveDocumentAction(input: {
  title: string;
  description: string;
  categoryId: string | null;
  content: string;
  isPublic: boolean;
  filePath: string | null;
  mimeType: string | null;
}) {
  const actor = await requireProfile(["administrador"]);
  const supabase = await createClient();
  const title = input.title.trim();
  const content = input.content.trim();
  if (!title || !content) {
    throw new Error("El título y el texto indexable son obligatorios.");
  }
  const { error } = await supabase.from("documents").insert({
    title,
    description: input.description.trim(),
    category_id: input.categoryId,
    content,
    is_public: input.isPublic,
    file_path: input.filePath,
    mime_type: input.mimeType,
    uploaded_by: actor.id,
  });
  if (error) {
    if (input.filePath) {
      const admin = createAdminClient();
      await admin.storage.from("documents").remove([input.filePath]);
    }
    throw new Error(error.message);
  }
  revalidatePath("/admin/documentos");
}

export async function deleteDocumentAction(formData: FormData) {
  await requireProfile(["administrador"]);
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const { data } = await supabase.from("documents").select("file_path").eq("id", id).single();
  if (data?.file_path) await supabase.storage.from("documents").remove([data.file_path]);
  await supabase.from("documents").delete().eq("id", id);
  revalidatePath("/admin/documentos");
}

export async function grantDocumentAction(formData: FormData) {
  const actor = await requireProfile(["administrador"]);
  const supabase = await createClient();
  const documentId = String(formData.get("document_id"));
  const userId = String(formData.get("user_id"));
  await supabase.from("document_permissions").upsert({
    document_id: documentId, user_id: userId, granted_by: actor.id,
  });
  revalidatePath("/admin/documentos");
}

export async function savePromptAction(formData: FormData) {
  await requireProfile(["administrador"]);
  const supabase = await createClient();
  await supabase.from("system_prompts").update({
    content: String(formData.get("content")),
  }).eq("kind", String(formData.get("kind")) as QueryKind);
  revalidatePath("/admin/prompts");
}
