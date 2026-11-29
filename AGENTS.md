# AGENTS.md — NetManager

## Descripción
NetManager centraliza el inventario de routers, switches, servidores y puntos de acceso Wi-Fi; permite consultar su estado y gestionar fallas. Usuarios: Administrador, Técnico y Responsable.

## Stack
- Runtime: Node.js 22 LTS.
- Backend HTTP: Express 5 (decisión de implementación para Lab. 14; INFRAESTRUCTURA.md selecciona PostgreSQL 17 y Node.js para el entorno, pero no fija framework backend).
- Base de datos: PostgreSQL 17, driver `pg`.
- Seguridad: `bcryptjs` para hash, `jsonwebtoken` para JWT, `helmet`, `cors`.
- Pruebas: Node.js Test Runner (`node:test`).

## Estructura
- `docs/`: documentos fuente de requisitos, análisis, modelo, infraestructura, API y navegación.
- `database/`: `schema.sql` y `seed.sql` del incremento de seguridad + P1.
- `backend/src/config`: variables y pool de PostgreSQL.
- `backend/src/middlewares`: autenticación, autorización y errores.
- `backend/src/modules/auth`: inicio/cierre de sesión y perfil.
- `backend/src/modules/equipos`: endpoints P1.
- `backend/src/modules/core`: endpoints P2–P8, reportes, auditoría y sondeos ICMP.
- `backend/src/server.js`: ciclo programado de monitoreo por intervalos configurados.
- `backend/src/utils`: validadores y auditoría.
- `backend/tests`: pruebas unitarias y peticiones REST Client.
- `frontend/`: interfaz de inventario y navegación a módulos P2–P8; validar los formularios y acciones en entorno local.
- `mock-api/`: `db.json` y pruebas del Laboratorio 13, conservados como referencia.

## Documentos de referencia
`docs/API_CONTRATO.md` y `docs/MODELO_DATOS.md` son la fuente de verdad. También se deben respetar `docs/REQUISITOS_FUNCIONALES.md`, `docs/REQUISITOS_NO_FUNCIONALES.md`, `docs/INFRAESTRUCTURA.md`, `docs/DISENO_FRONTEND.md` y `docs/MAPA_NAVEGACION.md`.
No cambiar rutas, nombres de campos, roles ni reglas sin aprobación del usuario.

## Comandos
Desde `backend/`:
- `npm install`
- Copiar `.env.example` a `.env` y completar `DATABASE_URL` y `JWT_SECRET`.
- Crear `proyecto_db` en PostgreSQL 17.
- `npm run db:schema` y `npm run db:seed` (requiere `psql` en PATH).
- `npm run dev` para desarrollo.
- `npm test` para pruebas unitarias.

## Convenciones
- Código y documentación en español cuando sean textos de interfaz; nombres de variables/funciones en inglés o snake_case donde corresponda al contrato.
- JSON y SQL usan `snake_case`.
- Respuestas exitosas: `{ exito, mensaje, datos }`; errores: `{ exito:false, codigo, mensaje, errores, fecha_hora }`.
- Nunca enviar `password_hash` al cliente.

## Reglas de seguridad
- Contraseñas solo como hash bcrypt; nunca texto plano.
- Secretos únicamente en variables de entorno; `.env` no se comparte.
- Consultas SQL parametrizadas.
- Validación obligatoria en backend.
- Autenticación JWT y autorización RBAC en cada endpoint protegido.
- Token con expiración de 30 minutos; logout invalida `jti` en tabla `sesion_revocada`.
- Bloqueo tras 5 intentos fallidos por 15 minutos.
- Auditoría de accesos y cambios; no guardar contraseñas, hashes ni tokens.
- Auditoría de solo inserción; la API no expone edición ni eliminación.
- CORS solo para `CORS_ORIGIN`.

## Reglas de trabajo
- Implementar un proceso por incremento.
- Antes de modificar un módulo, presentar plan y archivos afectados.
- No modificar el contrato ni el modelo sin aprobación.
- Mantener copia de seguridad antes de cada incremento.
- No afirmar que una prueba se ejecutó si no se ejecutó realmente.

## Definición de terminado
- Endpoints del incremento coinciden con API_CONTRATO.md.
- Validaciones de RF-01 a RF-04 y RNF-15 a RNF-30 aplicables al incremento implementadas.
- Pruebas automatizadas aprobadas y pruebas manuales documentadas.
- Auditoría registrada.
- Ninguna respuesta contiene `password_hash`.
- El frontend conserva P1 y expone navegación para P2–P8; los endpoints de los procesos están en `modules/core`. La cobertura visual y la validación integral de cada flujo deben verificarse antes de liberar v1.0.
