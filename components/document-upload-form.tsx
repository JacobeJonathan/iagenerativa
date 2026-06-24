"use client";

import { useRef, useState, useTransition } from "react";
import { saveDocumentAction } from "@/app/actions/admin";

interface Category {
  id: string;
  name: string;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export default function DocumentUploadForm({ categories }: { categories: Category[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const file = form.get("file");

    startTransition(async () => {
      try {
        let uploadedFile: { path: string; mimeType: string | null } | null = null;
        if (file instanceof File && file.size > 0) {
          if (file.size > MAX_FILE_SIZE) throw new Error("El archivo no puede superar los 20 MB.");
          const response = await fetch("/api/documents/upload", {
            method: "POST",
            headers: {
              "content-type": file.type || "application/octet-stream",
              "x-file-name": encodeURIComponent(file.name),
            },
            body: file,
          });
          const result = (await response.json()) as {
            path?: string;
            mimeType?: string | null;
            error?: string;
          };
          if (!response.ok || !result.path) {
            throw new Error(result.error || "No se pudo cargar el archivo.");
          }
          uploadedFile = { path: result.path, mimeType: result.mimeType || null };
        }

        await saveDocumentAction({
          title: String(form.get("title") || ""),
          description: String(form.get("description") || ""),
          categoryId: String(form.get("category_id") || "") || null,
          content: String(form.get("content") || ""),
          isPublic: form.get("is_public") === "on",
          filePath: uploadedFile?.path || null,
          mimeType: uploadedFile?.mimeType || null,
        });
        formRef.current?.reset();
        setMessage("Documento guardado correctamente.");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "No se pudo guardar el documento.");
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={submit} className="form">
      <label>Título<input name="title" required /></label>
      <label>
        Categoría
        <select name="category_id">
          <option value="">Sin categoría</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <label>Descripción<input name="description" /></label>
      <label>
        Texto indexable
        <textarea name="content" required placeholder="Pegue el contenido legal para habilitar búsquedas y citas." />
      </label>
      <label>Archivo adjunto (máximo 20 MB)<input name="file" type="file" /></label>
      <label style={{ display: "flex", gridTemplateColumns: "auto 1fr", alignItems: "center" }}>
        <input name="is_public" type="checkbox" style={{ width: "auto" }} />
        Visible para todos los usuarios
      </label>
      {error && <div className="alert">{error}</div>}
      {message && <div className="alert">{message}</div>}
      <button className="btn" disabled={pending}>{pending ? "Guardando..." : "Guardar documento"}</button>
    </form>
  );
}
