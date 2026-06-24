import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sesión no válida." }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,active")
    .eq("id", user.id)
    .single();
  if (!profile?.active || profile.role !== "administrador") {
    return NextResponse.json({ error: "Acceso no autorizado." }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "El archivo no puede superar los 20 MB." }, { status: 413 });
  }

  const originalName = decodeURIComponent(request.headers.get("x-file-name") || "documento");
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const body = await request.arrayBuffer();
  if (!body.byteLength || body.byteLength > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "El archivo está vacío o supera los 20 MB." }, { status: 400 });
  }

  const path = `${crypto.randomUUID()}-${safeName}`;
  const mimeType = request.headers.get("content-type") || "application/octet-stream";
  const admin = createAdminClient();
  const { error } = await admin.storage
    .from("documents")
    .upload(path, body, { contentType: mimeType, upsert: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ path, mimeType });
}
