import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const profile = await requireProfile();
  const supabase = await createClient();
  const [{ count: queryCount }, { count: documentCount }, { data: recent }] = await Promise.all([
    supabase.from("queries").select("*", { count: "exact", head: true }),
    supabase.from("documents").select("*", { count: "exact", head: true }),
    supabase.from("queries").select("id,title,kind,created_at,status").order("created_at", { ascending: false }).limit(5),
  ]);
  return <>
    <div className="page-head"><div><h1>Panel principal</h1><div className="muted">Bienvenido, {profile.name}.</div></div></div>
    <section className="grid grid-3">
      <div className="card"><div className="muted">Consultas visibles</div><div className="stat">{queryCount || 0}</div></div>
      <div className="card"><div className="muted">Documentos autorizados</div><div className="stat">{documentCount || 0}</div></div>
      <div className="card"><div className="muted">Rol actual</div><div className="stat" style={{ fontSize: 22, textTransform: "capitalize" }}>{profile.role}</div></div>
    </section>
    <section className="grid grid-2" style={{ marginTop: 18 }}>
      <div className="card">
        <h2>Acciones rápidas</h2>
        <div className="actions"><Link className="btn" href="/chat">Nueva consulta</Link>{profile.role === "abogado" && <Link className="btn btn-secondary" href="/redaccion">Redactar documento</Link>}</div>
      </div>
      <div className="card">
        <h2>Actividad reciente</h2>
        {!recent?.length && <p className="muted">Todavía no hay consultas.</p>}
        {recent?.map(item => <div className="source" key={item.id}><strong>{item.title}</strong><div className="muted">{new Date(item.created_at).toLocaleString("es-PE")} · {item.status}</div></div>)}
      </div>
    </section>
  </>;
}
