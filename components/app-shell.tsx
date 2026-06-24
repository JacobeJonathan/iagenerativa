import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { requireProfile } from "@/lib/auth";

export default async function AppShell({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  const isAdmin = profile.role === "administrador";
  const canDraft = profile.role === "abogado";
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">AL</span><span>Asistente Legal</span></div>
        <nav className="nav">
          <Link href="/dashboard">Panel principal</Link>
          <Link href="/chat">Chat legal</Link>
          {canDraft && <Link href="/redaccion">Redacción jurídica</Link>}
          <Link href="/historial">Historial</Link>
          {isAdmin && <>
            <Link href="/admin/usuarios">Usuarios</Link>
            <Link href="/admin/documentos">Documentos</Link>
            <Link href="/admin/prompts">Prompts base</Link>
            <Link href="/admin/consumo">Consumo API</Link>
          </>}
        </nav>
        <div className="sidebar-footer">
          <div>{profile.name}</div>
          <div style={{ textTransform: "capitalize", margin: "4px 0 12px" }}>{profile.role}</div>
          <form action={logoutAction}><button className="btn btn-secondary btn-small">Cerrar sesión</button></form>
        </div>
      </aside>
      <main className="main">
        <header className="topbar"><strong>DPNNA</strong><span className="muted">{profile.email}</span></header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
