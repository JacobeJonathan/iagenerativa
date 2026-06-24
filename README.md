# Asistente Legal DPNNA

MVP de gestión documental, consultas legales y redacción asistida definido por
`proceso.md`.

## Inicio

1. Copiar `.env.example` a `.env.local` y completar las credenciales.
2. Ejecutar `supabase/schema.sql` en el editor SQL de Supabase.
3. Crear un bucket privado llamado `documents`.
4. Instalar e iniciar:

```bash
npm install
npm run dev
```

El primer administrador se promueve ejecutando:

```sql
update public.profiles
set role = 'administrador'
where email = 'admin@institucion.gob.pe';
```

## Alcance

- Roles administrador, abogado y consultor.
- Usuarios e invitaciones administradas.
- Categorías, documentos y permisos por usuario.
- Chat legal con citas e historial.
- Redacción jurídica por tipos de producto.
- Exportación a DOCX y PDF.
- Métricas aproximadas de uso de IA.
- Prompts base configurables.

Sin credenciales de OpenAI, la aplicación devuelve una respuesta de demostración
basada en los documentos recuperados, útil para validar el flujo local.
