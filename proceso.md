## Roles y permisos del sistema

El sistema debe manejar usuarios con roles.

### Rol Administrador

El administrador puede:

- Crear nuevos usuarios.
- Editar usuarios.
- Desactivar usuarios.
- Asignar roles.
- Ver todos los documentos cargados.
- Eliminar documentos.
- Ver historial general de consultas.
- Ver consumo aproximado de la API.
- Gestionar categorías documentales.
- Configurar prompts base del sistema.

### Rol Abogado

El abogado puede:

- Iniciar sesión.
- Consultar documentos autorizados.
- Usar el chat legal.
- Usar el modo redacción.
- Generar proyectos de ley.
- Mejorar redacción.
- Comparar normas.
- Crear exposición de motivos.
- Crear matriz de consistencia.
- Generar resumen ejecutivo.
- Exportar respuestas a Word o PDF.
- Ver su propio historial.

### Rol Consultor

El consultor puede:

- Iniciar sesión.
- Realizar consultas legales.
- Ver respuestas con citas.
- Generar resúmenes ejecutivos.
- Ver solo documentos permitidos.
- No puede crear usuarios.
- No puede eliminar documentos.
- No puede modificar prompts del sistema.

---

## Gestión de usuarios

Crear un módulo llamado **Usuarios** visible solo para administradores.

Debe permitir:

- Crear usuario con nombre, correo y rol.
- Editar nombre, correo y rol.
- Activar o desactivar usuarios.
- Restablecer contraseña o enviar invitación.
- Ver fecha de creación.
- Ver último acceso.
- Ver estado del usuario: activo/inactivo.

Regla:

> Solo el administrador puede crear, editar o desactivar usuarios.

---

## Base de datos recomendada

Para el MVP usar:

- Supabase
- PostgreSQL

Motivo:

- Es más fácil de implementar.
- Ya incluye autenticación.
- Permite roles.
- Permite guardar historial.
- Permite almacenar documentos.
- Se integra bien con Next.js.
- Reduce tiempo de desarrollo.

Para una versión institucional futura, considerar:

- SQL Server
- Active Directory
- Microsoft 365
- SharePoint
- Azure OpenAI

No usar MongoDB para este MVP, salvo que exista una razón específica, porque el sistema necesita relaciones claras entre usuarios, roles, documentos, consultas, citas e historial.