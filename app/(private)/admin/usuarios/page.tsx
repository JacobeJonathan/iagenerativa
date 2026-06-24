import { inviteUserAction, sendResetAction, updateUserAction } from "@/app/actions/admin";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export default async function UsersPage() {
  await requireProfile(["administrador"]);
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
  const users = (data || []) as Profile[];
  return <>
    <div className="page-head"><div><h1>Usuarios</h1><div className="muted">Altas, roles, estado y recuperación de acceso.</div></div></div>
    <div className="grid grid-2">
      <section className="card">
        <h2>Invitar usuario</h2>
        <form action={inviteUserAction} className="form">
          <label>Nombre<input name="name" required /></label>
          <label>Correo<input name="email" type="email" required /></label>
          <label>Rol<select name="role"><option value="consultor">Consultor</option><option value="abogado">Abogado</option><option value="administrador">Administrador</option></select></label>
          <button className="btn">Enviar invitación</button>
        </form>
      </section>
      <section className="card"><h2>Resumen</h2><div className="stat">{users.length}</div><div className="muted">usuarios registrados</div></section>
    </div>
    <section className="card table-wrap" style={{ marginTop: 18 }}>
      <table><thead><tr><th>Usuario</th><th>Rol y estado</th><th>Creación / acceso</th><th>Acciones</th></tr></thead><tbody>
        {users.map(user => <tr key={user.id}>
          <td><strong>{user.name}</strong><div className="muted">{user.email}</div></td>
          <td>
            <form action={updateUserAction} className="actions">
              <input type="hidden" name="id" value={user.id} />
              <input name="name" defaultValue={user.name} aria-label="Nombre" style={{ width: 150 }} />
              <select name="role" defaultValue={user.role} aria-label="Rol" style={{ width: 145 }}><option value="consultor">Consultor</option><option value="abogado">Abogado</option><option value="administrador">Administrador</option></select>
              <select name="active" defaultValue={String(user.active)} aria-label="Estado" style={{ width: 110 }}><option value="true">Activo</option><option value="false">Inactivo</option></select>
              <button className="btn btn-small">Guardar</button>
            </form>
          </td>
          <td>{new Date(user.created_at).toLocaleDateString("es-PE")}<div className="muted">Último: {user.last_access_at ? new Date(user.last_access_at).toLocaleString("es-PE") : "Nunca"}</div></td>
          <td><form action={sendResetAction}><input type="hidden" name="email" value={user.email} /><button className="btn btn-secondary btn-small">Restablecer clave</button></form></td>
        </tr>)}
      </tbody></table>
    </section>
  </>;
}
