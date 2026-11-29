# Contrato de API REST – NetManager

**Proyecto:** NetManager – Sistema para administrar y revisar el estado de una red  
**Carrera:** Administración de Redes y Comunicaciones · Tecsup · Programación con Inteligencia Artificial  
**Etapa:** Arquitectura de Software – Especificación de la Interfaz de Comunicación Frontend-Backend  
**Documentos base:** `REQUISITOS_FUNCIONALES.md` (RF-01 a RF-33), `REQUISITOS_NO_FUNCIONALES.md` (RNF-01 a RNF-30), `MODELO_DATOS.md` y `DISENO_FRONTEND.md`.

---

## 1. Visión general y convenciones

### 1.1 Principios de diseño
La API de **NetManager** sigue el estilo arquitectónico **RESTful**, facilitando la integración desacoplada entre la interfaz de usuario web (`frontend/`) y el backend transaccional.
* **Protocolo y transporte:** HTTPS exclusivo (RNF-29), sobre puerto seguro (443 en producción, 3000 en entorno de pruebas/simulación).
* **Prefijo de ruta global:** `/api`
* **Formato de datos:** `application/json` con codificación UTF-8 para cuerpos de petición y respuesta, y `text/csv` para descargas de reportes.
* **Convención de nomenclatura:** Todas las claves en cuerpos JSON y parámetros de consulta utilizan **`snake_case`**, coincidiendo exactamente con los atributos del diccionario de datos de `MODELO_DATOS.md`.
* **Privacidad y confidencialidad:** Las respuestas **NUNCA** incluyen contraseñas en texto plano ni el atributo `password_hash` (RNF-16, RNF-25).

---

### 1.2 Estructura unificada de respuestas

#### 1.2.1 Respuesta de éxito para recurso individual (HTTP 200, 201)
```json
{
  "exito": true,
  "mensaje": "Equipo registrado exitosamente.",
  "datos": {
    "id": 1,
    "nombre": "RTR-CORE-01",
    "tipo": "router",
    "direccion_ip": "192.168.20.1",
    "marca": "Cisco",
    "modelo": "ISR 4331",
    "numero_serie": "SN-CIS-4331-001",
    "ubicacion": "Data Center - Rack A1",
    "estado": "activo",
    "red_id": 2,
    "grupo_id": 1,
    "fecha_creacion": "2026-11-16T08:00:00Z",
    "fecha_baja": null
  }
}
```

#### 1.2.2 Respuesta de éxito para colecciones paginadas (HTTP 200)
```json
{
  "exito": true,
  "datos": [
    {
      "id": 1,
      "nombre": "RTR-CORE-01",
      "tipo": "router",
      "direccion_ip": "192.168.20.1",
      "estado": "activo"
    }
  ],
  "meta": {
    "total": 48,
    "pagina": 1,
    "limite": 10,
    "total_paginas": 5
  }
}
```

#### 1.2.3 Respuesta unificada de error (HTTP 400, 401, 403, 404, 409, 500)
Cumple estrictamente con **RNF-01** (indica el campo y la acción correctiva sin exponer trazas técnicas internas) y **RNF-19** (mensajes neutrales de autenticación):
```json
{
  "exito": false,
  "codigo": "VALIDACION_FALLIDA",
  "mensaje": "Los datos enviados contienen errores de formato o reglas de negocio no satisfechas.",
  "errores": [
    {
      "campo": "direccion_ip",
      "mensaje": "La dirección IP '192.168.20.1' ya está asignada a otro equipo activo en el sistema."
    }
  ],
  "fecha_hora": "2026-11-16T11:40:00Z"
}
```

---

### 1.3 Códigos de estado HTTP estándar

| Código | Significado | Escenario de uso en NetManager |
|:---:|---|---|
| **200 OK** | Solicitud exitosa | Consultas `GET`, actualizaciones completas `PUT` o transiciones `PATCH`. |
| **201 Created** | Recurso creado | Altas exitosas de equipos, subredes, grupos, problemas, reparaciones o usuarios. |
| **204 No Content** | Operación exitosa sin cuerpo | Cierre de sesión (`POST /api/auth/logout`) o desactivación directa. |
| **400 Bad Request** | Error de formato / validación | Parámetros inválidos, tipos incorrectos o sintaxis JSON corrupta (RNF-01). |
| **401 Unauthorized** | Falta autenticación | Token no enviado, expirado o credenciales de inicio de sesión inválidas (RNF-15, RNF-19). |
| **403 Forbidden** | Acceso denegado por rol | Usuario autenticado intentando una acción que no le permite la matriz (RNF-21, RNF-22). |
| **404 Not Found** | Recurso no encontrado | Identificador (`id`) inexistente en la base de datos. |
| **409 Conflict** | Conflicto de negocio / unicidad | IP repetida (RF-02b), nombre de equipo o red duplicado, o borrado de red con equipos (RF-08). |
| **500 Internal Error** | Error no controlado del servidor | Excepción interna; se emite respuesta genérica sin revelar trazas técnicas (RNF-01). |

---

## 2. Catálogo de recursos y matriz de autorización

Conforme a la **Matriz de Autorización de `REQUISITOS_NO_FUNCIONALES.md` (Sección 7)**, las potestades por rol son:
* **Admin:** Administrador (gestión total de inventario, configuración, fallas, usuarios y auditoría).
* **Téc:** Técnico (consulta general, revisiones manuales, registro de fallas y reparaciones asignadas).
* **Resp:** Responsable de tecnología (solo lectura ejecutiva de inventario, problemas, avisos y reportes).

| Recurso | Método | Ruta | Descripción | RF / RNF | Roles Autorizados |
|---|:---:|---|---|---|:---:|
| **Auth** | `POST` | `/api/auth/login` | Autenticación y obtención de sesión | RNF-15..20 | *Público* |
| | `POST` | `/api/auth/logout` | Invalida sesión en servidor | RNF-20 | Admin, Téc, Resp |
| | `GET` | `/api/auth/me` | Obtiene perfil del usuario autenticado | RNF-21 | Admin, Téc, Resp |
| | `PUT` | `/api/auth/cambiar-password` | Cambio de contraseña propia | RNF-17 | Admin, Téc, Resp |
| **Equipos** | `GET` | `/api/equipos` | Listar equipos con filtros | RF-03 | Admin, Téc, Resp |
| | `GET` | `/api/equipos/{id}` | Detalle de un equipo específico | RF-03 | Admin, Téc, Resp |
| | `POST` | `/api/equipos` | Registrar nuevo equipo | RF-01, RF-02 | **Admin** |
| | `PUT` | `/api/equipos/{id}` | Modificar datos del equipo | RF-02 | **Admin** |
| | `PATCH` | `/api/equipos/{id}/baja` | Baja lógica de un equipo | RF-04 | **Admin** |
| | `DELETE` | `/api/equipos/{id}` | Borrado físico (solo sin historial) | RF-04 | **Admin** |
| **Redes** | `GET` | `/api/redes` | Listar subredes IPv4 | RF-05 | Admin, Téc, Resp |
| | `GET` | `/api/redes/{id}` | Detalle de una subred | RF-05 | Admin, Téc, Resp |
| | `POST` | `/api/redes` | Registrar subred IPv4 | RF-05, RF-06 | **Admin** |
| | `PUT` | `/api/redes/{id}` | Modificar subred | RF-06 | **Admin** |
| | `DELETE` | `/api/redes/{id}` | Eliminar subred sin equipos | RF-08 | **Admin** |
| **Grupos** | `GET` | `/api/grupos` | Listar áreas / oficinas | RF-07 | Admin, Téc, Resp |
| | `GET` | `/api/grupos/{id}` | Detalle de un grupo | RF-07 | Admin, Téc, Resp |
| | `POST` | `/api/grupos` | Registrar grupo / oficina | RF-07 | **Admin** |
| | `PUT` | `/api/grupos/{id}` | Modificar grupo | RF-07 | **Admin** |
| | `DELETE` | `/api/grupos/{id}` | Eliminar grupo sin equipos | RF-08 | **Admin** |
| **Puertos** | `GET` | `/api/puertos` | Listar puertos de equipos | RF-09 | Admin, Téc, Resp |
| | `POST` | `/api/puertos` | Registrar interfaz en equipo | RF-09 | **Admin** |
| | `PUT` | `/api/puertos/{id}` | Modificar interfaz | RF-09 | **Admin** |
| **Conexiones**| `GET` | `/api/conexiones` | Listar enlaces de topología | RF-10 | Admin, Téc, Resp |
| | `POST` | `/api/conexiones` | Enlazar dos puertos de equipos | RF-10, RF-11 | **Admin** |
| | `PATCH` | `/api/conexiones/{id}/desactivar` | Desactivar conexión (histórico) | RF-12 | **Admin** |
| **Config. Rev.**| `GET` | `/api/configuraciones-revision`| Consultar parámetros de sondeo | RF-13 | Admin, Téc, Resp |
| | `POST` | `/api/configuraciones-revision`| Programar revisión periódica | RF-13, RF-14 | **Admin** |
| | `PUT` | `/api/configuraciones-revision/{id}`| Modificar frecuencia / umbral | RF-14, RF-15 | **Admin** |
| | `PATCH` | `/api/configuraciones-revision/{id}/estado`| Pausar o reanudar sondeo | RF-15 | **Admin** |
| **Resultados**| `GET` | `/api/resultados-revision` | Consultar historial de sondeos | RF-18 | Admin, Téc, Resp |
| | `POST` | `/api/resultados-revision` | Registrar resultado manual/auto | RF-16, RF-17 | **Admin, Téc** |
| **Avisos** | `GET` | `/api/avisos` | Consultar bandeja de alertas | RF-22 | Admin, Téc, Resp |
| | `GET` | `/api/avisos/{id}` | Detalle de una alerta | RF-22 | Admin, Téc, Resp |
| | `PATCH` | `/api/avisos/{id}/reconocer` | Reconocer alerta temprana | RF-21 | **Admin** |
| | `PATCH` | `/api/avisos/{id}/descartar` | Descartar con comentario | RF-21 | **Admin** |
| | `POST` | `/api/avisos/{id}/convertir-problema`| Convertir aviso en avería | RF-21, RF-23 | **Admin** |
| **Problemas** | `GET` | `/api/problemas` | Listar incidencias / fallas | RF-29 | Admin, Téc, Resp |
| | `GET` | `/api/problemas/{id}` | Detalle completo de incidencia | RF-29 | Admin, Téc, Resp |
| | `POST` | `/api/problemas` | Registrar falla manual | RF-23 | **Admin, Téc** |
| | `PATCH` | `/api/problemas/{id}/asignar` | Asignar a técnico activo | RF-24 | **Admin** |
| | `PATCH` | `/api/problemas/{id}/resolver`| Resolver (con reparaciones) | RF-27 | **Admin, Téc (asignado)** |
| | `PATCH` | `/api/problemas/{id}/cerrar` | Cerrar incidencia resuelta | RF-28 | **Admin** |
| | `PATCH` | `/api/problemas/{id}/reabrir` | Reabrir con motivo | RF-28 | **Admin** |
| **Reparaciones**| `GET` | `/api/reparaciones` | Consultar intervenciones | RF-29, RF-32 | Admin, Téc, Resp |
| | `POST` | `/api/reparaciones` | Registrar trabajo técnico | RF-25, RF-26 | **Admin, Téc (asignado)** |
| **Reportes** | `GET` | `/api/reportes/inventario` | Reporte de inventario (JSON/CSV) | RF-30, RF-33 | Admin, Téc, Resp |
| | `GET` | `/api/reportes/problemas-pendientes`| Reporte fallas abiertas (JSON/CSV)| RF-31, RF-33 | Admin, Téc, Resp |
| | `GET` | `/api/reportes/reparaciones` | Reporte reparaciones (JSON/CSV) | RF-32, RF-33 | Admin, Téc, Resp |
| **Usuarios** | `GET` | `/api/roles` | Listar roles del sistema | RNF-21 | **Admin** |
| | `GET` | `/api/usuarios` | Listar cuentas de usuario | RNF-21 | **Admin** |
| | `GET` | `/api/usuarios/{id}` | Detalle de cuenta | RNF-21 | **Admin** |
| | `POST` | `/api/usuarios` | Crear usuario con credenciales | RNF-16..21 | **Admin** |
| | `PUT` | `/api/usuarios/{id}` | Modificar usuario y rol | RNF-21 | **Admin** |
| | `PATCH` | `/api/usuarios/{id}/estado` | Habilitar / deshabilitar cuenta | RNF-15 | **Admin** |
| | `POST` | `/api/usuarios/{id}/desbloquear`| Desbloquear cuenta bloqueada | RNF-18 | **Admin** |
| **Auditoría** | `GET` | `/api/auditoria` | Consultar bitácora de eventos | RNF-24..27 | **Admin** |
| | `GET` | `/api/auditoria/{id}` | Detalle de evento forense | RNF-24 | **Admin** |

---

## 3. Especificación detallada de endpoints por recurso

### 3.1 Módulo de Autenticación (`/api/auth`)

#### `POST /api/auth/login`
Inicia sesión verificando credenciales del usuario (RNF-15, RNF-18, RNF-19).
* **Parámetros:** Ninguno.
* **Cuerpo de la petición (JSON):**
```json
{
  "nombre_usuario": "admin",
  "password": "CLAVE_LOCAL_NO_VERSIONADA"
}
```
* **Respuesta exitosa (200 OK):**
```json
{
  "exito": true,
  "mensaje": "Inicio de sesión exitoso.",
  "datos": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "id": 1,
      "nombre_usuario": "admin",
      "nombre_completo": "Carlos Mendoza Alva",
      "correo_electronico": "carlos.mendoza@netmanager.local",
      "rol_id": 1,
      "rol_nombre": "administrador",
      "activo": true,
      "ultimo_acceso": "2026-11-16T08:00:00Z"
    }
  }
}
```
* **Respuestas de error:**
  * **401 Unauthorized:** Credenciales incorrectas o usuario inexistente (mensaje neutral RNF-19: `"Credenciales inválidas o cuenta temporalmente bloqueada."`).
  * **403 Forbidden:** Cuenta desactivada administrativamente (`"Su cuenta se encuentra inactiva. Contacte al Administrador."`).

---

### 3.2 Módulo de Inventario de Equipos (`/api/equipos`) – Proceso P1

#### `GET /api/equipos`
Lista los equipos registrados con soporte para búsqueda y filtrado multifactor (RF-03).
* **Parámetros de consulta (Query Params):**
  * `pagina` (entero, opcional, por defecto: `1`): Número de página.
  * `limite` (entero, opcional, por defecto: `10`, máx: `100`): Cantidad por página.
  * `nombre` (texto, opcional): Búsqueda parcial por nombre.
  * `tipo` (texto, opcional): Filtrar por `'router'`, `'switch'`, `'servidor'`, `'punto_acceso_wifi'`.
  * `red_id` (entero, opcional): Filtrar por subred.
  * `grupo_id` (entero, opcional): Filtrar por área/grupo.
  * `estado` (texto, opcional): Filtrar por `'activo'`, `'inactivo'`, `'en_mantenimiento'`, `'dado_de_baja'`.
* **Respuesta exitosa (200 OK):**
```json
{
  "exito": true,
  "datos": [
    {
      "id": 1,
      "nombre": "RTR-CORE-01",
      "tipo": "router",
      "direccion_ip": "192.168.20.1",
      "marca": "Cisco",
      "modelo": "ISR 4331",
      "numero_serie": "SN-CIS-4331-001",
      "ubicacion": "Data Center - Rack A1",
      "estado": "activo",
      "red_id": 2,
      "red_nombre": "Red Core y Distribución",
      "grupo_id": 1,
      "grupo_nombre": "Data Center Principal",
      "fecha_creacion": "2026-01-10T08:00:00Z",
      "fecha_baja": null
    }
  ],
  "meta": {
    "total": 1,
    "pagina": 1,
    "limite": 10,
    "total_paginas": 1
  }
}
```

#### `POST /api/equipos`
Registra un nuevo equipo en el inventario cumpliendo con el tope de 10 campos obligatorios (RNF-02, RF-01).
* **Roles autorizados:** Administrador.
* **Cuerpo de la petición (JSON):**
```json
{
  "nombre": "AP-WIFI-PISO2",
  "tipo": "punto_acceso_wifi",
  "direccion_ip": "192.168.50.12",
  "marca": "Ubiquiti",
  "modelo": "UniFi 6 Pro",
  "numero_serie": "SN-UBNT-U6P-005",
  "ubicacion": "Edificio Central - Techo Piso 2",
  "estado": "activo",
  "red_id": 5,
  "grupo_id": 5
}
```
* **Respuesta exitosa (201 Created):**
```json
{
  "exito": true,
  "mensaje": "Equipo registrado correctamente en el inventario.",
  "datos": {
    "id": 7,
    "nombre": "AP-WIFI-PISO2",
    "tipo": "punto_acceso_wifi",
    "direccion_ip": "192.168.50.12",
    "marca": "Ubiquiti",
    "modelo": "UniFi 6 Pro",
    "numero_serie": "SN-UBNT-U6P-005",
    "ubicacion": "Edificio Central - Techo Piso 2",
    "estado": "activo",
    "red_id": 5,
    "grupo_id": 5,
    "fecha_creacion": "2026-11-16T11:45:00Z",
    "fecha_baja": null
  }
}
```
* **Respuestas de error:**
  * **400 Bad Request:** Formato IPv4 inválido o tipo de equipo no autorizado (RF-02).
  * **409 Conflict:** Nombre duplicado, IP repetida entre equipos no dados de baja o IP fuera del rango de `red_id` (RF-02b, RF-02c, RNF-08).

#### `PATCH /api/equipos/{id}/baja`
Efectúa la baja lógica del equipo, conservando su historial intacto y suspendiendo revisiones (RF-04, RF-15).
* **Parámetros de ruta:** `id` (entero, ID del equipo).
* **Cuerpo de la petición (JSON):** Vacío `{}`.
* **Respuesta exitosa (200 OK):**
```json
{
  "exito": true,
  "mensaje": "El equipo ha sido dado de baja lógicamente y sus revisiones fueron suspendidas.",
  "datos": {
    "id": 1,
    "nombre": "RTR-CORE-01",
    "estado": "dado_de_baja",
    "fecha_baja": "2026-11-16T11:50:00Z"
  }
}
```

---

### 3.3 Módulo de Redes y Grupos (`/api/redes`, `/api/grupos`) – Proceso P2

#### `POST /api/redes`
Registra una subred IPv4 validando no solapamiento (RF-05, RF-06).
* **Roles autorizados:** Administrador.
* **Cuerpo de la petición (JSON):**
```json
{
  "nombre": "Red Servidores Backup",
  "direccion_red": "192.168.60.0",
  "prefijo": 24,
  "descripcion": "Segmento aislado para almacenamiento y copias de seguridad"
}
```
* **Respuesta exitosa (201 Created):** Retorna el objeto de la red creada con su `id` y `fecha_creacion`.
* **Respuestas de error:**
  * **409 Conflict:** Dirección de red repetida o rango CIDR solapado con otra subred existente (RF-06).

#### `DELETE /api/redes/{id}`
Elimina una subred siempre y cuando no tenga equipos vinculados (RF-08).
* **Respuesta de error si tiene equipos (409 Conflict):**
```json
{
  "exito": false,
  "codigo": "INTEGRIDAD_REFERENCIAL",
  "mensaje": "No se puede eliminar la red porque tiene 12 equipos asignados actualmente.",
  "errores": [
    {
      "campo": "id",
      "mensaje": "Reasigne o desvincule los equipos de esta red antes de intentar su eliminación."
    }
  ],
  "fecha_hora": "2026-11-16T11:52:00Z"
}
```

---

### 3.4 Módulo de Puertos y Conexiones (`/api/puertos`, `/api/conexiones`) – Proceso P3

#### `POST /api/conexiones`
Establece un enlace físico o inalámbrico entre dos puertos de equipos diferentes (RF-10, RF-11).
* **Roles autorizados:** Administrador.
* **Cuerpo de la petición (JSON):**
```json
{
  "puerto_origen_id": 2,
  "puerto_destino_id": 6,
  "tipo_medio": "cobre"
}
```
* **Respuesta exitosa (201 Created):**
```json
{
  "exito": true,
  "mensaje": "Conexión registrada y habilitada satisfactoriamente.",
  "datos": {
    "id": 6,
    "puerto_origen_id": 2,
    "puerto_destino_id": 6,
    "tipo_medio": "cobre",
    "estado": "activa",
    "fecha_conexion": "2026-11-16T11:55:00Z",
    "fecha_desconexion": null
  }
}
```
* **Respuestas de error (409 Conflict):**
  * Si algún puerto ya posee una conexión activa (RF-75b).
  * Si ambos puertos pertenecen al mismo equipo (RF-75c).
  * Si alguno de los dos equipos está en estado `'dado_de_baja'` (RF-75d).

#### `PATCH /api/conexiones/{id}/desactivar`
Desactiva una conexión liberando los puertos e ingresando `fecha_desconexion` (RF-12).
* **Respuesta exitosa (200 OK):**
```json
{
  "exito": true,
  "mensaje": "Conexión desactivada exitosamente. Puertos liberados.",
  "datos": {
    "id": 6,
    "estado": "inactiva",
    "fecha_desconexion": "2026-11-16T12:00:00Z"
  }
}
```

---

### 3.5 Módulo de Configuración de Revisiones (`/api/configuraciones-revision`) – Proceso P4

#### `POST /api/configuraciones-revision`
Configura los parámetros de monitoreo automático para un equipo activo (RF-13, RF-14).
* **Roles autorizados:** Administrador.
* **Cuerpo de la petición (JSON):**
```json
{
  "equipo_id": 4,
  "frecuencia_minutos": 5,
  "metodo": "ping",
  "fallos_consecutivos_aviso": 3,
  "activa": true
}
```
* **Respuesta exitosa (201 Created):** Objeto de configuración persistido.
* **Respuestas de error:**
  * **400 Bad Request:** Frecuencia fuera de rango 1–1440 min o umbral de fallos fuera de 1–10 (RF-14).
  * **409 Conflict:** El equipo ya posee una configuración registrada (relación 1:1) o el equipo no está `'activo'` (RF-14).

---

### 3.6 Módulo de Resultados de Revisión (`/api/resultados-revision`) – Proceso P5

#### `GET /api/resultados-revision`
Consulta el historial inmutable de verificaciones (RF-18, RNF-10).
* **Parámetros de consulta:** `equipo_id`, `fecha_inicio`, `fecha_fin`, `respondio`, `origen`, `pagina`, `limite`.
* **Respuesta exitosa (200 OK):** Retorna colección paginada ordenada cronológicamente descendente.

#### `POST /api/resultados-revision`
Registra el resultado de un sondeo manual por técnico o automático por sistema (RF-16, RF-17).
* **Roles autorizados:** Administrador, Técnico.
* **Cuerpo de la petición (JSON) – Revisión manual:**
```json
{
  "equipo_id": 4,
  "respondio": false,
  "tiempo_respuesta_ms": null,
  "origen": "manual",
  "observacion": "Comprobación presencial: LED de red apagado, no responde a ping local."
}
```
* **Respuesta exitosa (201 Created):** Retorna el resultado con `id` asignado y `usuario_id` del operador autenticado.

---

### 3.7 Módulo de Avisos y Alertas (`/api/avisos`) – Proceso P6

#### `PATCH /api/avisos/{id}/descartar`
Descarta un aviso exigiendo un comentario de justificación (RF-21, RF-127d).
* **Roles autorizados:** Administrador.
* **Cuerpo de la petición (JSON):**
```json
{
  "comentario_descarte": "Ventana programada de mantenimiento del proveedor de fibra. Falso positivo."
}
```
* **Respuesta exitosa (200 OK):** Aviso actualizado a estado `'descartado'`.
* **Respuesta de error (400 Bad Request):** Si se omite `comentario_descarte` o está vacío (RF-127d).

#### `POST /api/avisos/{id}/convertir-problema`
Transacción ACID: actualiza el aviso a `'convertido_en_problema'` y genera simultáneamente la incidencia en `problema` (RF-21, RF-23, RNF-09).
* **Roles autorizados:** Administrador.
* **Cuerpo de la petición (JSON):**
```json
{
  "descripcion": "Falla crítica confirmada: AP-WIFI-PISO1 inalcanzable tras 3 sondeos fallidos",
  "prioridad": "alta",
  "tecnico_asignado_id": 2
}
```
* **Respuesta exitosa (201 Created):**
```json
{
  "exito": true,
  "mensaje": "El aviso fue convertido exitosamente en problema y asignado al técnico.",
  "datos": {
    "aviso": {
      "id": 1,
      "estado": "convertido_en_problema",
      "fecha_gestion": "2026-11-16T12:05:00Z"
    },
    "problema": {
      "id": 6,
      "equipo_id": 4,
      "descripcion": "Falla crítica confirmada: AP-WIFI-PISO1 inalcanzable tras 3 sondeos fallidos",
      "prioridad": "alta",
      "estado": "asignado",
      "origen": "aviso",
      "aviso_id": 1,
      "tecnico_asignado_id": 2,
      "fecha_creacion": "2026-11-16T12:05:00Z"
    }
  }
}
```

---

### 3.8 Módulo de Problemas y Reparaciones (`/api/problemas`, `/api/reparaciones`) – Proceso P7

#### `POST /api/problemas`
Alta manual de un problema técnico (RF-23).
* **Roles autorizados:** Administrador, Técnico.
* **Cuerpo de la petición (JSON):**
```json
{
  "equipo_id": 2,
  "descripcion": "Atenuación severa y pérdidas de paquetes en puerto de enlace óptico",
  "prioridad": "critica"
}
```
* **Respuesta exitosa (201 Created):** Retorna el problema en estado `'abierto'`.

#### `POST /api/reparaciones`
Registra el informe técnico de intervención (RF-25, RF-26).
* **Roles autorizados:** Administrador, Técnico (únicamente sobre problemas que le fueron asignados, RNF-23).
* **Cuerpo de la petición (JSON):**
```json
{
  "problema_id": 6,
  "fecha_hora_inicio": "2026-11-16T12:15:00Z",
  "fecha_hora_fin": "2026-11-16T13:00:00Z",
  "acciones_realizadas": "Reemplazo de patch cord de fibra multimodo OM4 y limpieza con alcohol isopropílico de férula SFP+.",
  "solucionado": true
}
```
* **Respuesta exitosa (201 Created):** Registra la reparación y actualiza automáticamente el problema al estado `'en_reparacion'` si estaba en `'asignado'`.
* **Respuestas de error:**
  * **400 Bad Request:** `fecha_hora_fin` anterior a `fecha_hora_inicio` o `acciones_realizadas` vacías (RF-26).
  * **403 Forbidden:** El técnico autenticado no es el asignado a este problema (RF-26, RNF-23).

#### `PATCH /api/problemas/{id}/resolver`
Pasa el problema a estado `'resuelto'` validando que cuente con al menos una reparación (RF-27).
* **Respuesta de error si no tiene reparaciones (409 Conflict):**
```json
{
  "exito": false,
  "codigo": "REGLA_NEGOCIO_INCUMPLIDA",
  "mensaje": "No se puede marcar el problema como Resuelto sin haber registrado al menos una intervención de reparación (RF-27).",
  "errores": [
    {
      "campo": "estado",
      "mensaje": "Registre una reparación con las acciones técnicas ejecutadas antes de resolver."
    }
  ],
  "fecha_hora": "2026-11-16T13:05:00Z"
}
```

#### `PATCH /api/problemas/{id}/reabrir`
Reabre un problema cerrado exigiendo motivo obligatorio (RF-28).
* **Roles autorizados:** Administrador exclusivo.
* **Cuerpo de la petición (JSON):**
```json
{
  "motivo_reapertura": "Persiste la pérdida intermitente de paquetes en horas pico tras monitoreo de 24 horas."
}
```

---

### 3.9 Módulo de Reportes (`/api/reportes`) – Proceso P8

Permite consultar y exportar a CSV los 3 reportes normados (RF-30 a RF-33).
* **`GET /api/reportes/inventario?tipo=switch&estado=activo&formato=csv`**
* **`GET /api/reportes/problemas-pendientes?prioridad=alta&formato=csv`**
* **`GET /api/reportes/reparaciones?fecha_inicio=2026-11-01&fecha_fin=2026-11-16&formato=csv`**
* **Comportamiento ante filtros sin coincidencias:** Devuelve lista vacía con mensaje `"sin resultados"` (HTTP 200), **nunca error 404 ni 500** (RF-166c, RF-33).
* **Cabecera al exportar CSV:** `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="reporte_inventario_20261116.csv"`.

---

### 3.10 Módulo de Usuarios y Auditoría (`/api/usuarios`, `/api/auditoria`)

* **`GET /api/usuarios` y `POST /api/usuarios`:** Gestión exclusiva del Administrador (RNF-21). La creación valida que la contraseña cumpla con al menos 10 caracteres alfanuméricos (RNF-17). La respuesta **nunca** devuelve `password_hash`.
* **`GET /api/auditoria`:** Bitácora inmutable accesible solo para Administrador (RNF-26), filtrable por `usuario_id`, `operacion` y rango de fechas (RNF-27). Intentos de `POST`, `PUT` o `DELETE` externos son rechazados con **405 Method Not Allowed**.

---

## 4. Diagramas de secuencia de flujos clave

### 4.1 Flujo de alta exitosa de equipo y registro en auditoría (P1)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrador
    participant UI as NetManager Frontend
    participant API as Backend REST (/api/equipos)
    participant DB as PostgreSQL (equipo)
    participant AUD as PostgreSQL (auditoria)

    Admin->>UI: Ingresa datos en formulario (nombre, IP, red, grupo, etc.)
    UI->>UI: Validación local en cliente (campos obligatorios <= 10)
    UI->>API: POST /api/equipos (Bearer Token + JSON Payload)
    API->>API: Valida autenticación y rol 'administrador' (RNF-21)
    API->>API: Valida formato IPv4 y pertenencia CIDR (RF-02c)
    API->>DB: INSERT INTO equipo (...)
    Note over DB: Triggers validan IP en subred<br/>e índice parcial valida IP única
    DB-->>API: 201 Created (ID: 7, fecha_creacion)
    API->>AUD: INSERT INTO auditoria (operacion='alta', tabla='equipo', ...)
    AUD-->>API: Confirmado
    API-->>UI: HTTP 201 Created + JSON unificado
    UI-->>Admin: Muestra notificación de éxito y refresca inventario
```

---

### 4.2 Flujo de manejo de error de validación por IP duplicada (HTTP 409)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrador
    participant UI as NetManager Frontend
    participant API as Backend REST (/api/equipos)
    participant DB as PostgreSQL (equipo)

    Admin->>UI: Intenta registrar equipo con IP ya existente en la red
    UI->>API: POST /api/equipos (direccion_ip="192.168.20.1")
    API->>API: Verificación de permisos y parseo JSON
    API->>DB: INSERT INTO equipo (direccion_ip='192.168.20.1'...)
    Note over DB: Violación de índice único parcial:<br/>idx_equipo_ip_activa
    DB-->>API: Error PostgreSQL 23505 (unique_violation)
    API->>API: Mapea código SQL a error de negocio unificado
    API-->>UI: HTTP 409 Conflict<br/>{"exito": false, "codigo": "CONFLICTO_UNICIDAD", "errores": [{"campo": "direccion_ip", "mensaje": "La dirección IP ya se encuentra asignada a otro equipo activo."}]}
    UI-->>Admin: Resalta campo 'direccion_ip' en rojo con mensaje claro (RNF-01)
```

---

### 4.3 Flujo de conversión atómica de aviso en problema (P6 → P7)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrador
    participant UI as NetManager Frontend
    participant API as Backend REST (/api/avisos)
    participant DB as Base de Datos (Transacción ACID)

    Admin->>UI: Clic en "Convertir en problema" en aviso N.º 1
    UI->>API: POST /api/avisos/1/convertir-problema (prioridad="alta", tecnico_id=2)
    API->>DB: BEGIN TRANSACTION (RNF-09)
    API->>DB: UPDATE aviso SET estado='convertido_en_problema', usuario_gestion_id=1... WHERE id=1
    API->>DB: INSERT INTO problema (equipo_id=4, aviso_id=1, tecnico_asignado_id=2, estado='asignado'...)
    API->>DB: INSERT INTO auditoria (operacion='cambio_estado', tabla_afectada='aviso'...)
    DB-->>API: COMMIT exitoso
    API-->>UI: HTTP 201 Created (datos enlazados de aviso y problema)
    UI-->>Admin: Actualiza bandeja de avisos y abre seguimiento de problema
```

---

## 5. Especificación OpenAPI 3.0 (YAML)

A continuación se detalla la especificación OpenAPI 3.0 formal y válida para los tres recursos centrales de la aplicación: `/api/equipos`, `/api/avisos` y `/api/problemas`.

```yaml
openapi: 3.0.3
info:
  title: NetManager REST API
  description: API para la administración, monitoreo de estado y control de incidencias en redes informáticas.
  version: 1.0.0
servers:
  - url: http://localhost:3000/api
    description: Servidor de desarrollo y pruebas locales (Laboratorio 13)
  - url: https://netmanager.local/api
    description: Servidor de producción en AWS EC2

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    RespuestaExito:
      type: object
      properties:
        exito:
          type: boolean
          example: true
        mensaje:
          type: string
          example: Operación realizada satisfactoriamente.

    RespuestaError:
      type: object
      properties:
        exito:
          type: boolean
          example: false
        codigo:
          type: string
          example: VALIDACION_FALLIDA
        mensaje:
          type: string
          example: Los datos ingresados contienen errores.
        errores:
          type: array
          items:
            type: object
            properties:
              campo:
                type: string
                example: direccion_ip
              mensaje:
                type: string
                example: La dirección IP no pertenece a la subred seleccionada.
        fecha_hora:
          type: string
          format: date-time
          example: '2026-11-16T12:00:00Z'

    EquipoInput:
      type: object
      required:
        - nombre
        - tipo
        - direccion_ip
        - marca
        - modelo
        - ubicacion
        - estado
        - red_id
        - grupo_id
      properties:
        nombre:
          type: string
          example: SW-PISO1-01
        tipo:
          type: string
          enum: [router, switch, servidor, punto_acceso_wifi]
          example: switch
        direccion_ip:
          type: string
          format: ipv4
          example: 192.168.20.15
        marca:
          type: string
          example: Cisco
        modelo:
          type: string
          example: Catalyst 2960
        numero_serie:
          type: string
          nullable: true
          example: SN-CIS-2960-99
        ubicacion:
          type: string
          example: Edificio Central - Piso 1 - Rack D
        estado:
          type: string
          enum: [activo, inactivo, en_mantenimiento, dado_de_baja]
          example: activo
        red_id:
          type: integer
          example: 2
        grupo_id:
          type: integer
          example: 4

    Equipo:
      allOf:
        - $ref: '#/components/schemas/EquipoInput'
        - type: object
          properties:
            id:
              type: integer
              example: 1
            fecha_creacion:
              type: string
              format: date-time
              example: '2026-11-16T08:00:00Z'
            fecha_baja:
              type: string
              format: date-time
              nullable: true
              example: null

    Aviso:
      type: object
      properties:
        id:
          type: integer
          example: 1
        equipo_id:
          type: integer
          example: 4
        fecha_hora:
          type: string
          format: date-time
          example: '2026-11-16T09:30:00Z'
        motivo:
          type: string
          example: 3 fallos consecutivos sin respuesta. Se requiere revisión técnica.
        estado:
          type: string
          enum: [nuevo, reconocido, convertido_en_problema, descartado]
          example: nuevo
        comentario_descarte:
          type: string
          nullable: true
          example: null
        usuario_gestion_id:
          type: integer
          nullable: true
          example: null
        fecha_gestion:
          type: string
          format: date-time
          nullable: true
          example: null

    ProblemaInput:
      type: object
      required:
        - equipo_id
        - descripcion
        - prioridad
      properties:
        equipo_id:
          type: integer
          example: 4
        descripcion:
          type: string
          example: AP inaccesible en hall central tras caída de tensión eléctrica.
        prioridad:
          type: string
          enum: [baja, media, alta, critica]
          example: alta
        tecnico_asignado_id:
          type: integer
          nullable: true
          example: 2

    Problema:
      allOf:
        - $ref: '#/components/schemas/ProblemaInput'
        - type: object
          properties:
            id:
              type: integer
              example: 1
            estado:
              type: string
              enum: [abierto, asignado, en_reparacion, resuelto, cerrado]
              example: asignado
            origen:
              type: string
              enum: [manual, aviso]
              example: manual
            aviso_id:
              type: integer
              nullable: true
              example: null
            usuario_registro_id:
              type: integer
              example: 1
            motivo_reapertura:
              type: string
              nullable: true
              example: null
            fecha_creacion:
              type: string
              format: date-time
              example: '2026-11-16T10:00:00Z'
            fecha_cierre:
              type: string
              format: date-time
              nullable: true
              example: null

security:
  - bearerAuth: []

paths:
  /equipos:
    get:
      summary: Listar equipos de red con filtros
      tags: [Equipos]
      parameters:
        - name: tipo
          in: query
          schema:
            type: string
        - name: estado
          in: query
          schema:
            type: string
        - name: red_id
          in: query
          schema:
            type: integer
        - name: grupo_id
          in: query
          schema:
            type: integer
        - name: pagina
          in: query
          schema:
            type: integer
            default: 1
        - name: limite
          in: query
          schema:
            type: integer
            default: 10
      responses:
        '200':
          description: Lista de equipos obtenida exitosamente.
          content:
            application/json:
              schema:
                type: object
                properties:
                  exito:
                    type: boolean
                  datos:
                    type: array
                    items:
                      $ref: '#/components/schemas/Equipo'

    post:
      summary: Registrar nuevo equipo (Solo Administrador)
      tags: [Equipos]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/EquipoInput'
      responses:
        '201':
          description: Equipo creado exitosamente.
        '400':
          description: Datos inválidos o incompletos.
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/RespuestaError'
        '409':
          description: Conflicto de unicidad (IP duplicada o fuera de rango CIDR).
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/RespuestaError'

  /equipos/{id}/baja:
    patch:
      summary: Baja lógica de un equipo
      tags: [Equipos]
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Equipo dado de baja lógicamente y revisiones suspendidas.
        '404':
          description: Equipo no encontrado.

  /avisos:
    get:
      summary: Consultar bandeja de alertas
      tags: [Avisos]
      parameters:
        - name: estado
          in: query
          schema:
            type: string
            enum: [nuevo, reconocido, convertido_en_problema, descartado]
      responses:
        '200':
          description: Avisos obtenidos correctamente.
          content:
            application/json:
              schema:
                type: object
                properties:
                  exito:
                    type: boolean
                  datos:
                    type: array
                    items:
                      $ref: '#/components/schemas/Aviso'

  /avisos/{id}/descartar:
    patch:
      summary: Descartar aviso con comentario obligatorio
      tags: [Avisos]
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [comentario_descarte]
              properties:
                comentario_descarte:
                  type: string
                  example: Falsa alarma por reinicio de interfaz durante mantenimiento.
      responses:
        '200':
          description: Aviso descartado exitosamente.
        '400':
          description: Falta el comentario obligatorio de descarte.

  /avisos/{id}/convertir-problema:
    post:
      summary: Convertir aviso en incidencia formal (Transacción ACID)
      tags: [Avisos]
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [descripcion, prioridad]
              properties:
                descripcion:
                  type: string
                  example: Caída persistente de conexión tras 3 fallos consecutivos de sondeo.
                prioridad:
                  type: string
                  enum: [baja, media, alta, critica]
                  example: alta
                tecnico_asignado_id:
                  type: integer
                  example: 2
      responses:
        '201':
          description: Aviso convertido y problema creado exitosamente.

  /problemas:
    get:
      summary: Listar problemas técnicos registrados
      tags: [Problemas]
      parameters:
        - name: estado
          in: query
          schema:
            type: string
        - name: prioridad
          in: query
          schema:
            type: string
        - name: equipo_id
          in: query
          schema:
            type: integer
        - name: tecnico_asignado_id
          in: query
          schema:
            type: integer
      responses:
        '200':
          description: Lista de incidencias obtenida con éxito.
          content:
            application/json:
              schema:
                type: object
                properties:
                  exito:
                    type: boolean
                  datos:
                    type: array
                    items:
                      $ref: '#/components/schemas/Problema'

    post:
      summary: Registrar problema manualmente
      tags: [Problemas]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ProblemaInput'
      responses:
        '201':
          description: Problema registrado exitosamente.

  /problemas/{id}/resolver:
    patch:
      summary: Marcar problema como Resuelto (Requiere al menos 1 reparación)
      tags: [Problemas]
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Problema resuelto satisfactoriamente.
        '409':
          description: No se puede resolver sin registrar reparaciones previas (RF-27).
