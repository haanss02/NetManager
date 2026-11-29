# NetManager

Sistema web para administrar infraestructura de red, registrar equipos, documentar puertos y conexiones, monitorear disponibilidad mediante ICMP ping, gestionar avisos e incidencias y generar reportes.

## Alcance funcional

- P0: autenticación JWT y control de acceso por rol.
- P1: inventario de equipos, validación IPv4/subred y baja lógica.
- P2: redes IPv4 y grupos.
- P3: puertos y conexiones con validación de ocupación.
- P4: programación de revisiones ICMP por equipo (1 a 1440 minutos).
- P5: sondeo automático/manual e historial de resultados.
- P6: avisos por umbral configurable de fallos consecutivos.
- P7: problemas, asignación a técnicos e informes de reparación.
- P8: reportes de inventario, problemas y reparaciones, con exportación CSV.
- Auditoría de operaciones, consultable por Administrador.

**Importante:** la aplicación requiere pruebas de integración en el entorno de entrega. El monitoreo ICMP depende de que el backend permanezca encendido y de que la red permita ICMP. Un ping fallido puede deberse a filtrado ICMP y no demuestra por sí solo que el equipo esté apagado.

## Tecnologías

- Node.js 22.12 o superior
- Express 5
- PostgreSQL 17 o superior (incluye PostgreSQL 18)
- HTML, CSS y JavaScript
- JWT, bcryptjs, Helmet y CORS

## Requisitos previos

Instale Node.js, PostgreSQL y Git. Abra PowerShell en la carpeta `backend`.

## Instalación

```powershell
cd backend
npm.cmd install
Copy-Item .env.example .env
```

Edite `backend/.env`:
- `DATABASE_URL`: conexión PostgreSQL a `proyecto_db`.
- `JWT_SECRET`: secreto aleatorio de al menos 32 caracteres.
- `CORS_ORIGIN`: origen de Live Server, por defecto `http://127.0.0.1:5500`.

No comparta ni suba `.env`.

## Base de datos

Cree una base vacía llamada `proyecto_db` en pgAdmin o con `createdb`. Desde `backend` ejecute:

```powershell
npm.cmd run db:schema
npm.cmd run db:seed
```

Si la base ya tiene datos, haga respaldo antes de volver a ejecutar scripts. `schema.sql` usa `CREATE TABLE IF NOT EXISTS`; no sustituye un plan de migraciones.

## Ejecutar

Terminal 1:
```powershell
cd backend
npm.cmd start
```

La API queda en `http://localhost:4000`. Verifique `http://localhost:4000/api/health`.

Terminal 2: abra la carpeta `frontend` en VS Code y use Live Server sobre `index.html` (puerto 5500). La URL de API se define en `frontend/config.js`.

## Pruebas

```powershell
cd backend
npm.cmd test
npm.cmd audit
```

Las pruebas unitarias iniciales cubren validaciones de IPv4 y P1. Ejecute además las pruebas de integración de cada rol y módulo en el entorno PostgreSQL antes de usar una versión de producción.

## Usuarios de laboratorio

Consulte `docs/USUARIOS_PRUEBA.md`. El repositorio no incluye contraseñas reutilizables; configúrelas localmente con `npm run user:set-password -- <usuario>`.

## Monitoreo automático por ping

El monitoreo periódico de redes privadas se realiza mediante el **agente local Python**, no mediante un proceso programado dentro del backend:

1. Inicie PostgreSQL y el backend/API.
2. Ingrese como Administrador y abra **Monitoreo automático**.
3. Cree una configuración para cada equipo activo e indique frecuencia y umbral de fallos.
4. Configure `AGENT_API_KEY` en el backend y `agent/agent-config.json` en una laptop autorizada dentro de la red que se desea supervisar (consulte `agent/INSTRUCCIONES.md`).
5. Mantenga el agente ejecutándose. Este consulta los objetivos vencidos, realiza el ping desde la red local y envía los resultados a `/api/agent/results`.
6. Consulte **Resultados de ping** y **Avisos**. Si se alcanza el umbral, se crea un aviso que el Administrador puede reconocer, descartar con justificación o convertir en problema.

El sondeo manual de la interfaz usa el comando `ping` desde el equipo donde corre el backend. Por ello, si el backend está en AWS y no tiene una ruta/VPN hacia la VLAN privada, ese sondeo manual no representa la conectividad desde la laptop local; para la supervisión periódica de esa red se debe usar el agente. Un ping fallido significa «sin respuesta ICMP», no necesariamente que el dispositivo esté apagado.

## Roles

- Administrador: administración de infraestructura, configuración, gestión de avisos, asignación y auditoría.
- Técnico: consulta, sondeo manual, apertura de problemas y registro de reparaciones asignadas.
- Responsable: consulta de información y reportes.

## Uso de la IA en el proyecto

La IA fue útil para estructurar módulos, generar validaciones, proponer pruebas y documentar instalación. Sus errores potenciales incluyen asumir que una ruta o funcionalidad ya existía, generar comandos incompatibles con PowerShell y confundir la respuesta ICMP con el estado físico definitivo del dispositivo. La revisión humana debe verificar los archivos reales, ejecutar pruebas y validar los resultados en la red. En un próximo proyecto se definirían primero contratos API, matriz de roles, migraciones y pruebas de integración antes de generar las pantallas.

## Seguridad y despliegue

No publique `.env`, tokens ni contraseñas. Configure HTTPS, firewall, respaldo de PostgreSQL, rotación de secretos y monitoreo del propio servidor antes de desplegar. La auditoría es de solo inserción mediante trigger PostgreSQL.


## Ampliación del inventario de dispositivos

El inventario admite ahora: router, switch, firewall, servidor (compatibilidad con registros anteriores), servidor físico, servidor virtual, PC de escritorio, laptop, impresora, punto de acceso Wi-Fi, cámara IP y NVR. El formulario permite registrar también una dirección MAC opcional.

### Actualizar una base de datos existente

Antes de iniciar el backend, ejecutar una sola vez el script `database/002_ampliar_tipos_dispositivos.sql` sobre la base `proyecto_db`. Este script conserva los equipos y datos existentes; amplía la restricción del tipo y agrega la columna opcional `direccion_mac`.

En pgAdmin: abrir Query Tool sobre `proyecto_db`, cargar el archivo SQL y ejecutar. También puede ejecutarse con `psql`:
`psql -U postgres -d proyecto_db -f database/002_ampliar_tipos_dispositivos.sql`

Para instalaciones nuevas, `database/schema.sql` ya incluye los tipos ampliados y la columna MAC.

## Monitoreo desde una red local con servidor en AWS

La aplicación puede alojarse en AWS mientras un agente se ejecuta en una laptop dentro de la red local. El agente inicia conexiones HTTPS salientes hacia AWS, consulta los equipos con monitoreo activo y realiza ping desde la laptop; no requiere publicar puertos entrantes de la red local.

### Backend en AWS

Configure en el entorno del backend:
- `AGENT_API_KEY`: secreto aleatorio largo (mínimo recomendado 32 bytes) compartido únicamente con el agente local.
- `CORS_ORIGIN`: dominio público del frontend.
- `DATABASE_URL` y `JWT_SECRET`: secretos de producción.

El backend expone `/api/agent/targets` y `/api/agent/results`, protegidos mediante `X-NetManager-Agent-Key`. El sondeo automático del backend fue retirado para que las pruebas ICMP se originen desde la red local.

### Agente en la laptop

Consulte `agent/INSTRUCCIONES.md`. Copie `agent/agent-config.example.json` a `agent/agent-config.json`, indique la URL HTTPS pública de AWS y use el mismo `AGENT_API_KEY`. Ejecute `py -3 netmanager_agent.py` desde la carpeta `agent`.

### Alcance y limitaciones de Wi-Fi

El agente monitorea los equipos registrados y con configuración de revisión activa. No escanea automáticamente todas las direcciones de una subred. Agregar una red al inventario no garantiza que la laptop pueda alcanzarla: la WLAN debe tener rutas y reglas que permitan ICMP hacia las VLAN autorizadas. Si hay aislamiento Wi-Fi o ACL que bloqueen ese tráfico, se requiere una excepción aprobada, una VLAN de gestión o una VPN institucional. Para monitoreo continuo, la laptop debe permanecer encendida y conectada.

`AGENT_API_KEY` es un secreto de servidor y `agent/agent-config.json` es un secreto local: ninguno debe guardarse en Git.
