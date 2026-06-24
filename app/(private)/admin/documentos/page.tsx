import { deleteDocumentAction, grantDocumentAction, saveCategoryAction } from "@/app/actions/admin";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import DocumentUploadForm from "@/components/document-upload-form";

export default async function DocumentsPage() {
  await requireProfile(["administrador"]);
  const supabase = await createClient();
  const [{ data: categories }, { data: documents }, { data: users }] = await Promise.all([
    supabase.from("document_categories").select("*").order("name"),
    supabase.from("documents").select("*,document_categories(name)").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id,name,email").eq("active", true).order("name"),
  ]);
  return <>
    <div className="page-head"><div><h1>Documentos</h1><div className="muted">Base documental, categorías y autorizaciones.</div></div></div>
    <div className="grid grid-2">
      <section className="card">
        <h2>Nueva categoría</h2>
        <form action={saveCategoryAction} className="form"><label>Nombre<input name="name" required /></label><label>Descripción<textarea name="description" style={{ minHeight: 70 }} /></label><button className="btn">Crear categoría</button></form>
      </section>
      <section className="card">
        <h2>Cargar documento</h2>
        <DocumentUploadForm categories={categories || []} />
      </section>
    </div>
    <section className="card table-wrap" style={{ marginTop: 18 }}>
      <table><thead><tr><th>Documento</th><th>Categoría</th><th>Acceso</th><th>Autorizar usuario</th><th></th></tr></thead><tbody>
        {documents?.map(doc => <tr key={doc.id}>
          <td><strong>{doc.title}</strong><div className="muted">{doc.description}</div></td>
          <td>{(doc.document_categories as unknown as { name: string } | null)?.name || "—"}</td>
          <td><span className="badge">{doc.is_public ? "General" : "Restringido"}</span></td>
          <td><form action={grantDocumentAction} className="actions"><input type="hidden" name="document_id" value={doc.id} /><select name="user_id" required style={{ width: 200 }}><option value="">Seleccione</option>{users?.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select><button className="btn btn-small">Autorizar</button></form></td>
          <td><form action={deleteDocumentAction}><input type="hidden" name="id" value={doc.id} /><button className="btn btn-danger btn-small">Eliminar</button></form></td>
        </tr>)}
        {!documents?.length && <tr><td colSpan={5} className="muted">No hay documentos.</td></tr>}
      </tbody></table>
    </section>
  </>;
}
