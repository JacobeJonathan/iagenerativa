import { savePromptAction } from "@/app/actions/admin";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { kindLabels, type QueryKind } from "@/lib/types";

export default async function PromptsPage() {
  await requireProfile(["administrador"]);
  const supabase = await createClient();
  const { data } = await supabase.from("system_prompts").select("*").order("kind");
  return <>
    <div className="page-head"><div><h1>Prompts base</h1><div className="muted">Instrucciones institucionales utilizadas en cada función.</div></div></div>
    <div className="grid">
      {data?.map(prompt => <form action={savePromptAction} className="card form" key={prompt.id}>
        <input type="hidden" name="kind" value={prompt.kind} />
        <h2>{kindLabels[prompt.kind as QueryKind]}</h2>
        <textarea name="content" defaultValue={prompt.content} required />
        <div><button className="btn">Guardar cambios</button></div>
      </form>)}
    </div>
  </>;
}
