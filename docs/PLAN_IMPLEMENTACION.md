# Plan de implementación

## Fase 1 — Fundaciones

- Proyecto Next.js/TypeScript, configuración y diseño base.
- Clientes Supabase para navegador, servidor y administración.
- Esquema PostgreSQL, índices, funciones, triggers y RLS.

## Fase 2 — Identidad y administración

- Inicio/cierre de sesión y protección de rutas.
- Perfiles y roles.
- Gestión de usuarios, invitaciones, activación y edición.

## Fase 3 — Conocimiento documental

- Categorías y documentos.
- Extracción inicial de texto, almacenamiento y permisos.
- Recuperación textual de fuentes autorizadas.

## Fase 4 — Asistencia legal

- Chat con contexto, citas e historial.
- Modos de redacción: proyecto de ley, mejora, comparación, exposición de
  motivos, matriz de consistencia y resumen ejecutivo.
- Exportación DOCX/PDF.

## Fase 5 — Gobierno y operación

- Prompts configurables.
- Métricas de consumo.
- Auditoría, validación, manejo de errores y pruebas de compilación.

## Evolución institucional

- Sustituir Auth por Active Directory.
- Migrar documentos a SharePoint y datos a SQL Server.
- Cambiar el adaptador de IA a Azure OpenAI.
- Incorporar OCR, embeddings y revisión humana formal.
