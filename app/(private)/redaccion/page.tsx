import LegalWorkspace from "@/components/legal-workspace";
import { requireProfile } from "@/lib/auth";

export default async function DraftingPage() {
  await requireProfile(["abogado"]);
  return <><div className="page-head"><div><h1>Redacción jurídica</h1><div className="muted">Herramientas especializadas para producción normativa.</div></div></div><LegalWorkspace initialMode="proyecto_ley" modes={["proyecto_ley","mejora_redaccion","comparacion_normas","exposicion_motivos","matriz_consistencia","resumen_ejecutivo"]} /></>;
}
