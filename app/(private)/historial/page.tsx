import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { kindLabels, type QueryKind } from "@/lib/types";

export default async function HistoryPage() {
  const profile = await requireProfile();
  const supabase = await createClient();
  const { data } = await supabase.from("queries").select("id,title,kind,status,created_at,profiles(name)").order("created_at", { ascending: false }).limit(100);
  return <>
    <div className="page-head"><div><h1>Historial {profile.role === "administrador" ? "general" : "personal"}</h1><div className="muted">Registro de consultas y generaciones.</div></div></div>
    <div className="card table-wrap"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Consulta</th>{profile.role === "administrador" && <th>Usuario</th>}<th>Estado</th></tr></thead><tbody>
      {data?.map(item => <tr key={item.id}><td>{new Date(item.created_at).toLocaleString("es-PE")}</td><td>{kindLabels[item.kind as QueryKind]}</td><td>{item.title}</td>{profile.role === "administrador" && <td>{(item.profiles as unknown as { name: string } | null)?.name || "—"}</td>}<td><span className={`badge ${item.status === "failed" ? "off" : ""}`}>{item.status}</span></td></tr>)}
      {!data?.length && <tr><td colSpan={5} className="muted">No hay actividad registrada.</td></tr>}
    </tbody></table></div>
  </>;
}
