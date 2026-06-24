import OpenAI from "openai";
import type { QueryKind } from "@/lib/types";

interface Source {
  id: string;
  title: string;
  content: string;
}

export async function generateLegalResponse(
  kind: QueryKind,
  prompt: string,
  systemPrompt: string,
  sources: Source[],
) {
  const context = sources
    .map((source, index) => `[${index + 1}] ${source.title}\n${source.content}`)
    .join("\n\n");
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

  if (!apiKey) {
    throw new Error(
      "La inteligencia artificial no está configurada. Agregue OPENAI_API_KEY en .env.local y reinicie el servidor.",
    );
  }

  const openai = new OpenAI({ apiKey });
  const response = await openai.chat.completions.create({
    model,
    temperature: 0.2,
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `SOLICITUD:\n${prompt}\n\nCONTEXTO AUTORIZADO:\n${context || "Sin contexto documental."}`,
      },
    ],
  });

  return {
    text: response.choices[0]?.message.content || "No se generó una respuesta.",
    model,
    promptTokens: response.usage?.prompt_tokens || 0,
    completionTokens: response.usage?.completion_tokens || 0,
  };
}
