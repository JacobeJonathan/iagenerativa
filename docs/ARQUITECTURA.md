# Arquitectura del MVP

## Capas

1. **Presentación:** Next.js App Router, React y componentes accesibles.
2. **Aplicación:** Server Actions y Route Handlers para casos de uso.
3. **Dominio:** permisos por rol, consultas, documentos, redacción y auditoría.
4. **Infraestructura:** Supabase Auth, PostgreSQL, Storage y OpenAI.

## Módulos

| Módulo | Responsabilidad | Roles |
|---|---|---|
| Autenticación | Sesión, cierre y recuperación | Todos |
| Panel | Indicadores y accesos rápidos | Todos |
| Usuarios | Alta, edición, estado, rol e invitación | Administrador |
| Documentos | Carga, categorías, permisos y eliminación | Administrador |
| Chat legal | Consulta, recuperación, respuesta y citas | Todos |
| Redacción | Productos jurídicos y mejora de textos | Abogado |
| Historial | Consultas propias o globales | Todos / Administrador |
| Prompts | Plantillas base por función | Administrador |
| Consumo | Tokens, solicitudes y costo aproximado | Administrador |

## Flujo de consulta

1. Se valida sesión y estado activo.
2. Se seleccionan únicamente documentos visibles para el usuario.
3. PostgreSQL recupera fragmentos por búsqueda de texto.
4. El proveedor de IA recibe pregunta, prompt base y contexto.
5. Se persisten consulta, mensajes, citas y consumo estimado.
6. La respuesta puede exportarse a Word o PDF.

## Seguridad

- Middleware exige sesión en rutas privadas.
- Las operaciones privilegiadas vuelven a validar el rol en servidor.
- RLS restringe filas por usuario, rol y permisos documentales.
- La clave `service_role` solo se usa en servidor para administración de Auth.
- Los documentos se almacenan en un bucket privado.
