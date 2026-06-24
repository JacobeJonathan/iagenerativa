"use server";

import { requireProfile } from "@/lib/auth";
import { generateLegalResponse } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";
import type { QueryKind } from "@/lib/types";

export async function generateAction(input: { kind: QueryKind; prompt: string }) {
  const profile = await requireProfile();
  if (profile.role === "consultor" && input.kind !== "chat" && input.kind !== "resumen_ejecutivo") {
    throw new Error("El rol consultor no tiene permiso para este modo.");
  }
  const supabase = await createClient();
  const { data: sourceRows } = await supabase.rpc("search_authorized_documents", {
    search_text: input.prompt,
    result_limit: 5,
  });
  const sources = (sourceRows || []) as { id: string; title: string; content: string }[];
  const { data: promptRow } = await supabase
    .from("system_prompts").select("content").eq("kind", input.kind).single();
  const systemPrompt = promptRow?.content || "Actúa como asistente legal y cita las fuentes.";

  const { data: query, error } = await supabase.from("queries").insert({
    user_id: profile.id,
    kind: input.kind,
    title: input.prompt.slice(0, 100),
    status: "pending",
  }).select().single();
  if (error) throw new Error(error.message);
  await supabase.from("messages").insert({
    query_id: query.id, role: "user", content: input.prompt,
  });

  try {
    const result = await generateLegalResponse(input.kind, input.prompt, systemPrompt, sources);
    const { data: message } = await supabase.from("messages").insert({
      query_id: query.id, role: "assistant", content: result.text,
    }).select().single();
    if (message && sources.length) {
      await supabase.from("citations").insert(sources.map((source, index) => ({
        message_id: message.id,
        document_id: source.id,
        label: `[${index + 1}] ${source.title}`,
        excerpt: source.content.slice(0, 500),
      })));
    }
    await supabase.from("api_usage").insert({
      user_id: profile.id,
      query_id: query.id,
      model: result.model,
      prompt_tokens: result.promptTokens,
      completion_tokens: result.completionTokens,
      estimated_cost: ((result.promptTokens * 0.4 + result.completionTokens * 1.6) / 1_000_000),
    });
    await supabase.from("queries").update({ status: "completed" }).eq("id", query.id);
    return { queryId: query.id, answer: result.text, sources };
  } catch (cause) {
    await supabase.from("queries").update({ status: "failed" }).eq("id", query.id);
    throw cause;
  }
}
