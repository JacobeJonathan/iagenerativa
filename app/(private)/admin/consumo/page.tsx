import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function UsagePage() {
  await requireProfile(["administrador"]);
  const supabase = await createClient();
  const { data } = await supabase.from("api_usage").select("*,profiles(name,email)").order("created_at", { ascending: false }).limit(250);
  const usage = data || [];
  const tokens = usage.reduce((sum, row) => sum + row.prompt_tokens + row.completion_tokens, 0);
  const cost = usage.reduce((sum, row) => sum + Number(row.estimated_cost), 0);
  return <>
    <div className="page-head"><div><h1>Consumo aproximado de API</h1><div className="muted">Métricas calculadas por solicitud; validar precios con el proveedor.</div></div></div>
    <section className="grid grid-3">
      <div className="card"><div className="muted">Solicitudes</div><div className="stat">{usage.length}</div></div>
      <div className="card"><div className="muted">Tokens</div><div className="stat">{tokens.toLocaleString("es-PE")}</div></div>
      <div className="card"><div className="muted">Costo estimado USD</div><div className="stat">${cost.toFixed(4)}</div></div>
    </section>
    <section className="card table-wrap" style={{ marginTop: 18 }}><table><thead><tr><th>Fecha</th><th>Usuario</th><th>Modelo</th><th>Entrada</th><th>Salida</th><th>Costo</th></tr></thead><tbody>
      {usage.map(row => <tr key={row.id}><td>{new Date(row.created_at).toLocaleString("es-PE")}</td><td>{(row.profiles as unknown as { name: string } | null)?.name || "—"}</td><td>{row.model}</td><td>{row.prompt_tokens}</td><td>{row.completion_tokens}</td><td>${Number(row.estimated_cost).toFixed(6)}</td></tr>)}
      {!usage.length && <tr><td colSpan={6} className="muted">Sin consumo registrado.</td></tr>}
    </tbody></table></section>
  </>;
}
