"use client";

import { useState, useTransition } from "react";
import { generateAction } from "@/app/actions/legal";
import { kindLabels, type QueryKind } from "@/lib/types";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { jsPDF } from "jspdf";

interface Props { modes: QueryKind[]; initialMode?: QueryKind }

export default function LegalWorkspace({ modes, initialMode = "chat" }: Props) {
  const [mode, setMode] = useState<QueryKind>(initialMode);
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<{ id: string; title: string; content: string }[]>([]);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit() {
    setError("");
    startTransition(async () => {
      try {
        const result = await generateAction({ kind: mode, prompt });
        setAnswer(result.answer);
        setSources(result.sources);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "No se pudo generar la respuesta.");
      }
    });
  }

  async function exportWord() {
    const doc = new Document({ sections: [{ children: [
      new Paragraph({ children: [new TextRun({ text: kindLabels[mode], bold: true, size: 32 })] }),
      ...answer.split("\n").map(line => new Paragraph(line)),
    ] }] });
    const blob = await Packer.toBlob(doc);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${mode}.docx`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function exportPdf() {
    const pdf = new jsPDF();
    pdf.setFontSize(16); pdf.text(kindLabels[mode], 15, 18);
    pdf.setFontSize(10);
    pdf.text(pdf.splitTextToSize(answer, 180), 15, 30);
    pdf.save(`${mode}.pdf`);
  }

  return <div className="card workspace">
    <aside className="modes">
      <h2>Modo de trabajo</h2>
      {modes.map(item => <button key={item} className={`mode ${item === mode ? "active" : ""}`} onClick={() => setMode(item)}>{kindLabels[item]}</button>)}
    </aside>
    <section className="editor">
      <div><h2>{kindLabels[mode]}</h2><div className="muted">La respuesta utilizará únicamente documentos autorizados.</div></div>
      <textarea value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="Describa la consulta o pegue el texto jurídico..." />
      <div className="actions"><button className="btn" disabled={pending || prompt.trim().length < 5} onClick={submit}>{pending ? "Generando..." : "Generar"}</button></div>
      {error && <div className="alert">{error}</div>}
      {answer && <>
        <div className="answer">{answer}</div>
        <div className="actions"><button className="btn btn-secondary" onClick={exportWord}>Exportar Word</button><button className="btn btn-secondary" onClick={exportPdf}>Exportar PDF</button></div>
        <div><h2>Fuentes</h2>{sources.length ? sources.map((source, index) => <div className="source" key={source.id}><strong>[{index + 1}] {source.title}</strong><div className="muted">{source.content.slice(0, 220)}…</div></div>) : <div className="muted">No se recuperaron fuentes.</div>}</div>
      </>}
    </section>
  </div>;
}
