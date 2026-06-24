import LegalWorkspace from "@/components/legal-workspace";

export default function ChatPage() {
  return <><div className="page-head"><div><h1>Chat legal</h1><div className="muted">Consultas sustentadas en documentación autorizada.</div></div></div><LegalWorkspace modes={["chat", "resumen_ejecutivo"]} /></>;
}
