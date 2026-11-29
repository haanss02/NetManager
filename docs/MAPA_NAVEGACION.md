# Mapa de Navegación y Especificación de Pantallas – NetManager

**Proyecto:** NetManager – Sistema para administrar y revisar el estado de una red  
**Carrera:** Administración de Redes y Comunicaciones · Tecsup · Programación con Inteligencia Artificial  
**Etapa:** Diseño de Interfaz de Usuario y Arquitectura de Navegación Frontend  
**Documentos base:** `API_CONTRATO.md`, `MODELO_DATOS.md`, `DISENO_FRONTEND.md`, `REQUISITOS_FUNCIONALES.md` (RF-01 a RF-33) y `REQUISITOS_NO_FUNCIONALES.md` (RNF-01 a RNF-30).  
**Entorno de simulación:** JSON Server (`http://localhost:3000`) / Backend REST (`/api`).

---

## 1. Visión general y arquitectura de navegación

NetManager está concebido como una aplicación web técnica (SPA o modular multi-vista) orientada a la operación y supervisión de infraestructura de red en tiempo y forma. La arquitectura de navegación responde a la **Matriz de Autorización RBAC** normada en `REQUISITOS_NO_FUNCIONALES.md` (Sección 7) y `ANALISIS_PROYECTO.md` (Sección 6, Decisión 2), diferenciando estrictamente tres roles:

* **Administrador (`admin` / `rol_id: 1`):** Control total del inventario, topología, configuraciones de sondeo, atención de alertas, asignación de problemas, gestión de cuentas de usuario y auditoría del sistema.
* **Técnico (`tecnico` / `rol_id: 2`):** Perfil operativo para consulta de inventario, ejecución de revisiones manuales en sitio, apertura manual de incidencias y registro de informes de intervenciones técnicas asignadas.
* **Responsable de Tecnología (`responsable` / `rol_id: 3`):** Perfil gerencial y directivo con acceso de solo lectura al estado de la infraestructura, problemas, alertas y generación/exportación de reportes ejecutivos en formato CSV.

### 1.1 Principios de navegación y experiencia de usuario
1. **Barra lateral dinámica (Sidebar):** Muestra únicamente las opciones y módulos permitidos según el rol del usuario autenticado (RNF-21, RNF-22). Las opciones restringidas se ocultan en la vista y su acceso por URL directa es bloqueado por guardas de ruta emitiendo código HTTP 403.
2. **Accesibilidad e independencia de color:** Todos los indicadores de estado combinan color, ícono SVG y etiqueta textual explícita (RNF-03).
3. **Validación y retroalimentación inmediata:** Formularios con un máximo de 10 campos obligatorios en el registro de equipos (RNF-02), resaltado visual de campos observados y mensajes comprensibles orientados a la acción correctiva sin trazas internas (RNF-01).
4. **Visualización técnica sin desbordamiento:** Disposición adaptable en CSS Grid y Flexbox optimizada para resolución base de 1280×720 sin barras de desplazamiento horizontal (RNF-12).

---

## 2. Diagrama global de navegación

A continuación se ilustra el flujo de pantallas y la bifurcación por roles autorizados:

```mermaid
flowchart TD
    classDef public fill:#ECEFF1,stroke:#607D8B,stroke-width:2px,color:#263238;
    classDef admin fill:#E3F2FD,stroke:#1565C0,stroke-width:2px,color:#0D47A1;
    classDef tech fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px,color:#1B5E20;
    classDef resp fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px,color:#E65100;
    classDef shared fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,color:#4A148C;

    Login["P0: Inicio de Sesión / Autenticación"]:::public
    Dash["P0-D: Dashboard Central"]:::shared

    P1["P1: Inventario de Equipos"]:::shared
    P2["P2: Redes y Grupos"]:::shared
    P3["P3: Puertos y Conexiones"]:::shared
    P4["P4: Configuración de Revisiones"]:::shared
    P5["P5: Resultados de Revisión"]:::shared
    P6["P6: Bandeja de Avisos"]:::shared
    P7["P7: Problemas y Reparaciones"]:::shared
    P8["P8: Reportes y Exportación CSV"]:::shared

    AdmUser["ADM-1: Gestión de Usuarios"]:::admin
    AdmAudit["ADM-2: Bitácora de Auditoría"]:::admin

    Login -->|POST /auth/login| Dash

    Dash --> P1
    Dash --> P2
    Dash --> P3
    Dash --> P4
    Dash --> P5
    Dash --> P6
    Dash --> P7
    Dash --> P8

    Dash -->|Solo Administrador| AdmUser
    Dash -->|Solo Administrador| AdmAudit

    P6 -->|Convertir aviso en problema| P7
    P1 -->|Configurar monitoreo| P4
    P1 -->|Ver interfaces| P3
    P7 -->|Registrar informe técnico| P7
```

---

## 3. Catálogo detallado de pantallas del sistema

### 3.1 P0: Inicio de Sesión (`/login`)
* **Propósito:** Autenticar al operador en la plataforma mediante credenciales institucionales, emitiendo el token de sesión y estableciendo el perfil RBAC activo (RNF-15 a RNF-20).
* **Roles autorizados:** Público / Todos los usuarios registrados.
* **Componentes visuales:** Formulario centrado con campos de nombre de usuario y contraseña, botón de envío con estado de carga, y selector de usuario de prueba rápida para entorno de laboratorio (Lab 13).
* **Operaciones CRUD:** Ninguna sobre recursos de red (Operación de sesión).
* **Endpoints consumidos:**

| Método | Endpoint REST | Descripción | Payload / Parámetros | Respuesta exitosa | Respuestas de error |
|:---:|---|---|---|:---:|:---:|
| `POST` | `/api/auth/login`<br>`(POST /usuarios?nombre_usuario=...)` | Verificación de credenciales | `{"nombre_usuario": "...", "password": "..."}` | `200 OK` (token + usuario) | `401 Unauthorized` (RNF-19)<br>`403 Forbidden` (inactivo) |

---

### 3.2 P0-D: Dashboard Central (`/dashboard`)
* **Propósito:** Panel técnico principal que condensa el estado operativo global de la infraestructura de red en tiempo real, métricas clave y accesos directos (RNF-03).
* **Roles autorizados:** Administrador, Técnico, Responsable de tecnología.
* **Componentes visuales:**
  * Tarjetas de resumen métrico: Total de equipos activos, avisos nuevos pendientes, fallas abiertas/en reparación y disponibilidad porcentual.
  * Gráfico o indicador de distribución de equipos por tipo (`router`, `switch`, `servidor`, `punto_acceso_wifi`).
  * Tabla compacta de las últimas 5 alertas disparadas en la red.
* **Operaciones CRUD:** **R** (Read / Consulta agregada).
* **Endpoints consumidos:**

| Método | Endpoint REST | Propósito | Parámetros | Respuesta |
|:---:|---|---|---|:---:|
| `GET` | `/api/equipos` (`/equipos`) | Contabilizar equipos activos/inactivos | `estado=activo` | `200 OK` |
| `GET` | `/api/avisos` (`/avisos`) | Bandeja de avisos recientes no resueltos | `estado=nuevo&_limit=5` | `200 OK` |
| `GET` | `/api/problemas` (`/problemas`) | Conteo de incidencias activas | `estado_ne=cerrado` | `200 OK` |
| `GET` | `/api/resultados-revision` (`/resultados-revision`) | Métricas de sondeo reciente | `_limit=10&_sort=fecha_hora&_order=desc` | `200 OK` |

---

### 3.3 P1: Inventario de Equipos (`/equipos`) – Proceso P1
* **Propósito:** Gestión integral del ciclo de vida de los dispositivos de red: alta, consulta con búsqueda multifactor, actualización y baja lógica programada (RF-01, RF-02, RF-03, RF-04).
* **Roles autorizados:**
  * **Administrador:** Acceso total (**C-R-U-D** / Baja lógica).
  * **Técnico / Responsable:** Solo lectura (**R**) con capacidades completas de búsqueda y filtros.
* **Componentes visuales:**
  * Barra de filtros: Búsqueda por texto (nombre/marca/modelo), selector por tipo, subred (`red_id`), grupo (`grupo_id`) y estado.
  * Tabla con badges textuales + color (`activo`, `inactivo`, `en_mantenimiento`, `dado_de_baja`).
  * Botón primario: *"Nuevo Equipo"* (abre modal o vista de registro, máx. 10 campos, RNF-02).
  * Menú de acciones por fila: *"Editar"*, *"Ver Detalle"*, *"Gestionar Puertos"* y *"Dar de Baja"*.
  * Modal de confirmación obligatoria para baja lógica (RF-04).
* **Operaciones CRUD:**
  * **Create:** Alta de equipo con validación de IP en subred y unicidad.
  * **Read:** Listado paginado y filtrado de equipos.
  * **Update:** Edición de metadatos (marca, modelo, ubicación, red, grupo).
  * **Patch/Delete:** Baja lógica (`PATCH /equipos/{id}/baja` actualiza a `dado_de_baja` y fecha) o eliminación física (`DELETE` solo si no tiene historial).
* **Endpoints consumidos:**

| Método | Endpoint REST | Rol | Descripción | Payload / Parámetros | Respuestas HTTP |
|:---:|---|:---:|---|---|:---:|
| `GET` | `/api/equipos` (`/equipos`) | Todos | Listar inventario filtrado | `tipo`, `estado`, `red_id`, `grupo_id`, `pagina`, `limite` | `200 OK` |
| `GET` | `/api/equipos/{id}` (`/equipos/{id}`) | Todos | Detalle completo de equipo | `id` en ruta | `200 OK`, `404 Not Found` |
| `POST` | `/api/equipos` (`/equipos`) | **Admin** | Registrar nuevo equipo | `{"nombre", "tipo", "direccion_ip", "marca", "modelo", "numero_serie", "ubicacion", "estado", "red_id", "grupo_id"}` | `201 Created`, `400 Bad Request`, `409 Conflict` |
| `PUT` | `/api/equipos/{id}` (`/equipos/{id}`) | **Admin** | Actualización total de datos | Objeto completo de equipo | `200 OK`, `400`, `409 Conflict` |
| `PATCH` | `/api/equipos/{id}/baja`<br>`(PATCH /equipos/{id})` | **Admin** | Baja lógica y suspensión de revisiones | `{"estado": "dado_de_baja", "fecha_baja": "..."}` | `200 OK`, `404 Not Found` |
| `DELETE` | `/api/equipos/{id}` (`/equipos/{id}`) | **Admin** | Borrado físico de equipo sin dependencias | `id` en ruta | `200 OK` / `204`, `409 Conflict` |

---

### 3.4 P2: Redes y Grupos (`/redes-grupos`) – Proceso P2
* **Propósito:** Administración de los esquemas de direccionamiento IPv4 organizacionales y la jerarquía de agrupaciones físicas/funcionales (RF-05 a RF-08).
* **Roles autorizados:**
  * **Administrador:** Creación, edición y eliminación de subredes y áreas (**C-R-U-D**).
  * **Técnico / Responsable:** Solo lectura (**R**).
* **Componentes visuales:**
  * Pestañas tabuladas: *«Subredes IPv4»* y *«Oficinas / Grupos»*.
  * Tabla de subredes: Nombre, dirección de red, prefijo CIDR, máscara calculada, equipos asociados y descripción.
  * Formulario de subred: Validación de solapamiento en cliente y cálculo automático de rango de host válidos.
  * Tabla de grupos: Nombre de oficina/área, descripción y cantidad de dispositivos vinculados.
  * Bloqueo de borrado: Si una red o grupo posee equipos asociados, el botón de eliminar se deshabilita o muestra advertencia informativa clara (RF-08).
* **Operaciones CRUD:**
  * **Create:** Alta de subred IPv4 y de grupo organizacional.
  * **Read:** Listado de subredes y grupos.
  * **Update:** Modificación de descripciones y nombres.
  * **Delete:** Eliminación condicionada a 0 equipos vinculados.
* **Endpoints consumidos:**

| Método | Endpoint REST | Rol | Descripción | Payload / Parámetros | Respuestas HTTP |
|:---:|---|:---:|---|---|:---:|
| `GET` | `/api/redes` (`/redes`) | Todos | Listar todas las subredes | Ninguno | `200 OK` |
| `POST` | `/api/redes` (`/redes`) | **Admin** | Crear subred IPv4 | `{"nombre", "direccion_red", "prefijo", "descripcion"}` | `201 Created`, `409 Conflict` (solapada) |
| `PUT` / `PATCH` | `/api/redes/{id}` (`/redes/{id}`) | **Admin** | Modificar datos de subred | Atributos modificados | `200 OK`, `400 Bad Request` |
| `DELETE` | `/api/redes/{id}` (`/redes/{id}`) | **Admin** | Eliminar subred sin equipos | `id` en ruta | `200 OK`, `409 Conflict` (con equipos) |
| `GET` | `/api/grupos` (`/grupos`) | Todos | Listar grupos / oficinas | Ninguno | `200 OK` |
| `POST` | `/api/grupos` (`/grupos`) | **Admin** | Registrar nueva área | `{"nombre", "descripcion"}` | `201 Created`, `409 Conflict` |
| `PUT` / `PATCH` | `/api/grupos/{id}` (`/grupos/{id}`) | **Admin** | Actualizar área | `{"descripcion": "..."}` | `200 OK` |
| `DELETE` | `/api/grupos/{id}` (`/grupos/{id}`) | **Admin** | Eliminar área vacía | `id` en ruta | `200 OK`, `409 Conflict` |

---

### 3.5 P3: Puertos y Conexiones (`/puertos-conexiones`) – Proceso P3
* **Propósito:** Gestión de interfaces físicas/lógicas de cada equipo y formalización de enlaces de topología de red punto a punto (RF-09 a RF-12).
* **Roles autorizados:**
  * **Administrador:** Registro de interfaces y enlace/desactivación de conexiones (**C-R-U-D**).
  * **Técnico / Responsable:** Solo lectura (**R** / Visualización topológica).
* **Componentes visuales:**
  * Selector maestro de equipo para visualizar sus interfaces registradas.
  * Tabla de puertos: Nombre de interfaz (`eth0`, `GigabitEthernet0/1`), tipo (`fast_ethernet`, `gigabit_ethernet`, `fibra_optica`, `inalambrica`), estado administrativo y conexión actual.
  * Panel / Formulario de nueva conexión: Selección de puerto origen y puerto destino (filtrando puertos ya ocupados en enlaces activos y validando equipos distintos, RF-75b, RF-75c).
  * Tabla de conexiones: Puerto A, Puerto B, Medio (`cobre`, `fibra`, `inalambrico`), Estado (`activa`, `inactiva`), Fecha inicio y Fecha desconexión.
  * Botón *"Desactivar enlace"*: Realiza desactivación lógica conservando el histórico (RF-12).
* **Operaciones CRUD:**
  * **Create:** Agregar puerto a un equipo; establecer nueva conexión entre dos puertos libres.
  * **Read:** Listar puertos por equipo y conexiones activas/históricas.
  * **Update / Patch:** Modificar estado del puerto; desactivar conexión activa (`PATCH /conexiones/{id}/desactivar`).
  * **Delete:** Eliminar conexión o puerto sin referencias históricas.
* **Endpoints consumidos:**

| Método | Endpoint REST | Rol | Descripción | Payload / Parámetros | Respuestas HTTP |
|:---:|---|:---:|---|---|:---:|
| `GET` | `/api/puertos` (`/puertos`) | Todos | Listar puertos de equipos | `equipo_id` (opcional) | `200 OK` |
| `POST` | `/api/puertos` (`/puertos`) | **Admin** | Registrar interfaz de red | `{"equipo_id", "nombre", "tipo_interfaz", "estado"}` | `201 Created`, `409 Conflict` |
| `PATCH` | `/api/puertos/{id}` (`/puertos/{id}`) | **Admin** | Cambiar estado del puerto | `{"estado": "deshabilitado"}` | `200 OK` |
| `GET` | `/api/conexiones` (`/conexiones`) | Todos | Listar enlaces de topología | `estado` (`activa`/`inactiva`) | `200 OK` |
| `POST` | `/api/conexiones` (`/conexiones`) | **Admin** | Enlazar dos puertos de red | `{"puerto_origen_id", "puerto_destino_id", "tipo_medio"}` | `201 Created`, `409 Conflict` (puerto ocupado) |
| `PATCH` | `/api/conexiones/{id}/desactivar`<br>`(PATCH /conexiones/{id})` | **Admin** | Desactivar conexión activa | `{"estado": "inactiva", "fecha_desconexion": "..."}` | `200 OK`, `404 Not Found` |

---

### 3.6 P4: Configuración de Revisiones (`/configuraciones-revision`) – Proceso P4
* **Propósito:** Programar y calibrar los parámetros de supervisión automatizada periódica por ping para cada equipo activo (RF-13, RF-14, RF-15).
* **Roles autorizados:**
  * **Administrador:** Alta, calibración, pausa y reanudación (**C-R-U-D**).
  * **Técnico / Responsable:** Consulta de parámetros vigentes (**R**).
* **Componentes visuales:**
  * Tabla de configuraciones: Equipo, IP, frecuencia (en minutos), método (`ping`), umbral de fallos consecutivos (1 a 10) y estado (`activa` / `pausada`).
  * Modal de programación: Selección de equipo (solo activos y sin configuración previa - regla 1:1), deslizador o input para frecuencia (1 a 1440 min) y umbral de fallos.
  * Switch / Interruptor de estado rápido para pausar o reactivar el sondeo por dispositivo.
* **Operaciones CRUD:**
  * **Create:** Programar sondeo periódico para un equipo activo nuevo.
  * **Read:** Listar configuraciones con filtros por estado y equipo.
  * **Update / Patch:** Ajustar frecuencia y umbral; alternar bandera `activa: true/false`.
  * **Delete:** Eliminar programación de supervisión.
* **Endpoints consumidos:**

| Método | Endpoint REST | Rol | Descripción | Payload / Parámetros | Respuestas HTTP |
|:---:|---|:---:|---|---|:---:|
| `GET` | `/api/configuraciones-revision`<br>`(/configuraciones-revision)` | Todos | Listar parámetros de sondeo | `equipo_id`, `activa` | `200 OK` |
| `POST` | `/api/configuraciones-revision`<br>`(/configuraciones-revision)` | **Admin** | Programar monitoreo 1:1 | `{"equipo_id", "frecuencia_minutos", "metodo", "fallos_consecutivos_aviso", "activa": true}` | `201 Created`, `400 Bad Request`, `409 Conflict` |
| `PATCH` | `/api/configuraciones-revision/{id}/estado`<br>`(PATCH /configuraciones-revision/{id})` | **Admin** | Pausar o reanudar sondeo | `{"activa": false, "fecha_modificacion": "..."}` | `200 OK`, `404 Not Found` |
| `PUT` | `/api/configuraciones-revision/{id}`<br>`(/configuraciones-revision/{id})` | **Admin** | Modificar frecuencia y umbrales | `{"frecuencia_minutos", "fallos_consecutivos_aviso", ...}` | `200 OK`, `400 Bad Request` |

---

### 3.7 P5: Resultados de Revisión y Sondeo Manual (`/resultados-revision`) – Proceso P5
* **Propósito:** Registro y auditoría del historial inmutable de comprobaciones de conectividad (automáticas por demonio y manuales en sitio) (RF-16 a RF-18, RNF-10).
* **Roles autorizados:**
  * **Administrador y Técnico:** Consulta del historial y registro de revisiones manuales (**C-R**).
  * **Responsable:** Solo lectura del historial (**R**).
  * *Inmutabilidad:* **Prohibido UPDATE y DELETE** en la interfaz para preservar la fidelidad forense (RF-18).
* **Componentes visuales:**
  * Filtros cronológicos: Selector de fechas (inicio / fin), filtro por equipo, resultado (`respondió` / `no respondió`) y origen (`automático` / `manual`).
  * Tabla de eventos: Fecha/hora exacta, Equipo evaluado, Dirección IP, Estado (badge: `Respondió [OK]` / `Sin Respuesta [FALLO]`), Latencia en milisegundos, Origen y Observaciones técnicas.
  * Formulario *"Ejecutar Revisión Manual"*: Permite a un técnico ingresar el resultado de una prueba presencial (equipo, respondio, latencia opcional y comentario técnico no vacío).
* **Operaciones CRUD:**
  * **Create:** Registro de resultado de prueba manual por técnico/admin.
  * **Read:** Consulta paginada del historial histórico inmutable.
* **Endpoints consumidos:**

| Método | Endpoint REST | Rol | Descripción | Payload / Parámetros | Respuestas HTTP |
|:---:|---|:---:|---|---|:---:|
| `GET` | `/api/resultados-revision`<br>`(/resultados-revision)` | Todos | Consultar historial inmutable | `equipo_id`, `respondio`, `origen`, `_page`, `_limit`, `_sort=fecha_hora` | `200 OK` |
| `POST` | `/api/resultados-revision`<br>`(/resultados-revision)` | **Admin, Técnico** | Registrar resultado manual | `{"equipo_id", "respondio", "tiempo_respuesta_ms", "origen": "manual", "observacion": "..."}` | `201 Created`, `400 Bad Request` |

---

### 3.8 P6: Bandeja de Avisos y Alertas (`/avisos`) – Proceso P6
* **Propósito:** Supervisión reactiva de alertas tempranas generadas por fallos consecutivos acumulados, con flujo de triaje administrativo (RF-19 a RF-22).
* **Roles autorizados:**
  * **Administrador:** Triaje completo: reconocer, descartar con comentario o convertir en problema (**R-U/Transición**).
  * **Técnico / Responsable:** Visualización de la bandeja de alertas (**R**).
* **Componentes visuales:**
  * Pestañas de estado: *«Nuevos»*, *«Reconocidos»*, *«Convertidos en problema»* y *«Descartados»*.
  * Tarjetas / Filas de alerta: Equipo, IP, fecha de disparo, motivo de alerta (*"3 fallos consecutivos sin respuesta. Se requiere revisión técnica"*).
  * Acciones administrativas (solo visibles para Admin):
    * Botón *"Reconocer"*: Pasa estado a `reconocido`.
    * Botón *"Descartar"*: Abre modal exigiendo comentario obligatorio de justificación (RF-21, RF-127d).
    * Botón *"Convertir en Problema"*: Abre modal para fijar prioridad (`baja`, `media`, `alta`, `critica`) y asignar a un técnico activo, derivando el flujo a P7.
* **Operaciones CRUD:**
  * **Read:** Listar avisos con filtros por estado.
  * **Update / Patch:** Reconocer aviso; descartar con comentario; conversión transaccional en avería formal.
* **Endpoints consumidos:**

| Método | Endpoint REST | Rol | Descripción | Payload / Parámetros | Respuestas HTTP |
|:---:|---|:---:|---|---|:---:|
| `GET` | `/api/avisos` (`/avisos`) | Todos | Listar bandeja de alertas | `estado`, `equipo_id` | `200 OK` |
| `PATCH` | `/api/avisos/{id}/reconocer`<br>`(PATCH /avisos/{id})` | **Admin** | Reconocer alerta temprana | `{"estado": "reconocido", "usuario_gestion_id": 1, "fecha_gestion": "..."}` | `200 OK`, `404 Not Found` |
| `PATCH` | `/api/avisos/{id}/descartar`<br>`(PATCH /avisos/{id})` | **Admin** | Descartar con comentario obligatorio | `{"estado": "descartado", "comentario_descarte": "...", "usuario_gestion_id": 1, ...}` | `200 OK`, `400 Bad Request` (sin comentario) |
| `POST` | `/api/avisos/{id}/convertir-problema`<br>`(PATCH /avisos/{id} + POST /problemas)` | **Admin** | Convertir atómicamente aviso en problema formal | `{"descripcion": "...", "prioridad": "...", "tecnico_asignado_id": ...}` | `201 Created`, `409 Conflict` |

---

### 3.9 P7: Gestión de Problemas y Reparaciones (`/problemas-reparaciones`) – Proceso P7
* **Propósito:** Gestión integral del ciclo de vida de fallas confirmadas (`abierto` → `asignado` → `en_reparacion` → `resuelto` → `cerrado`) y documentación de los informes técnicos de intervención (RF-23 a RF-29).
* **Roles autorizados:**
  * **Administrador:** Apertura manual, asignación de técnicos, resolución, cierre formal y reapertura justificada (**C-R-U-D**).
  * **Técnico:** Registro manual de averías, consulta de incidencias, y registro obligatorio de reparaciones sobre problemas asignados (**C-R-U**).
  * **Responsable:** Solo lectura (**R**).
* **Componentes visuales:**
  * Tablero Kanban o Vista en Tabla por estados: Abierto, Asignado, En Reparación, Resuelto, Cerrado.
  * Indicadores de prioridad con badges contrastados: `baja` (azul), `media` (ámbar), `alta` (naranja), `critica` (rojo).
  * Modal *"Registrar Falla Manual"*: Equipo, descripción clara y prioridad.
  * Modal *"Asignar Técnico"*: Selector de técnicos activos disponibles (solo Admin).
  * Panel desplegable de intervenciones: Historial de reparaciones por problema con fechas de inicio/fin, técnico responsable, acciones realizadas y si se solucionó la falla.
  * Formulario *"Registrar Informe de Reparación"*: Habilitado para el técnico asignado (`fecha_hora_inicio`, `fecha_hora_fin`, `acciones_realizadas`, `solucionado: true/false`).
  * Validación de transición a `resuelto`: El sistema bloquea el paso a `resuelto` si no hay al menos una reparación registrada (RF-27).
  * Modal *"Reabrir Problema"*: Exige motivo técnico detallado (solo Admin, RF-28).
* **Operaciones CRUD:**
  * **Create:** Alta de nuevo problema manual; alta de intervención técnica de reparación.
  * **Read:** Listado de problemas con filtros por estado, prioridad, equipo y técnico asignado; listado de reparaciones por incidencia.
  * **Update / Patch:** Asignar técnico, actualizar estado a en reparación, resolver, cerrar o reabrir.
* **Endpoints consumidos:**

| Método | Endpoint REST | Rol | Descripción | Payload / Parámetros | Respuestas HTTP |
|:---:|---|:---:|---|---|:---:|
| `GET` | `/api/problemas` (`/problemas`) | Todos | Listar fallas técnicas | `estado`, `prioridad`, `equipo_id`, `tecnico_asignado_id` | `200 OK` |
| `POST` | `/api/problemas` (`/problemas`) | **Admin, Técnico** | Alta manual de falla | `{"equipo_id", "descripcion", "prioridad", "estado": "abierto", "origen": "manual"}` | `201 Created`, `400 Bad Request` |
| `PATCH` | `/api/problemas/{id}/asignar`<br>`(PATCH /problemas/{id})` | **Admin** | Asignar a técnico activo | `{"estado": "asignado", "tecnico_asignado_id": ...}` | `200 OK`, `404 Not Found` |
| `GET` | `/api/reparaciones` (`/reparaciones`) | Todos | Consultar intervenciones | `problema_id` | `200 OK` |
| `POST` | `/api/reparaciones` (`/reparaciones`) | **Admin, Técnico (asignado)** | Documentar trabajo técnico | `{"problema_id", "tecnico_id", "fecha_hora_inicio", "fecha_hora_fin", "acciones_realizadas", "solucionado"}` | `201 Created`, `400 Bad Request`, `403 Forbidden` |
| `PATCH` | `/api/problemas/{id}/resolver`<br>`(PATCH /problemas/{id})` | **Admin, Técnico (asignado)** | Marcar incidencia resuelta | `{"estado": "resuelto"}` | `200 OK`, `409 Conflict` (sin reparación) |
| `PATCH` | `/api/problemas/{id}/cerrar`<br>`(PATCH /problemas/{id})` | **Admin** | Cerrar formalmente problema | `{"estado": "cerrado", "fecha_cierre": "..."}` | `200 OK`, `404 Not Found` |
| `PATCH` | `/api/problemas/{id}/reabrir`<br>`(PATCH /problemas/{id})` | **Admin** | Reabrir incidencia con motivo | `{"estado": "abierto", "motivo_reapertura": "...", "fecha_cierre": null}` | `200 OK`, `400 Bad Request` (sin motivo) |

---

### 3.10 P8: Reportes y Exportación CSV (`/reportes`) – Proceso P8
* **Propósito:** Generación, visualización tabular y exportación a archivo CSV de los 3 reportes normados del sistema (RF-30 a RF-33).
* **Roles autorizados:** Administrador, Técnico, Responsable de tecnología (Acceso universal de visualización y exportación).
* **Componentes visuales:**
  * Selector del tipo de reporte:
    1. *Reporte 1 – Inventario general de equipos* (filtros: tipo, estado, subred, grupo).
    2. *Reporte 2 – Problemas técnicos pendientes* (filtros: estado, prioridad, rango de fechas).
    3. *Reporte 3 – Reparaciones técnicas efectuadas* (filtros: rango de fechas obligatorio, técnico, si fue solucionado).
  * Botón *"Filtrar / Consultar"*: Carga la previsualización en tabla web (muestra mensaje de cortesía *"sin resultados"* si no hay coincidencias, nunca error 404/500, RF-33).
  * Botón *"Exportar a CSV"*: Descarga archivo `.csv` formateado con cabeceras y codificación UTF-8.
* **Operaciones CRUD:** **R** (Read / Reportes agregados).
* **Endpoints consumidos:**

| Método | Endpoint REST | Descripción | Parámetros de consulta | Respuesta esperada |
|:---:|---|---|---|:---:|
| `GET` | `/api/reportes/inventario`<br>`(/equipos con filtros)` | Reporte de inventario | `tipo`, `estado`, `red_id`, `grupo_id`, `formato=csv` | `200 OK` (JSON o CSV) |
| `GET` | `/api/reportes/problemas-pendientes`<br>`(/problemas?estado_ne=cerrado)` | Reporte de fallas abiertas | `prioridad`, `fecha_inicio`, `fecha_fin`, `formato=csv` | `200 OK` (JSON o CSV) |
| `GET` | `/api/reportes/reparaciones`<br>`(/reparaciones con filtros)` | Reporte de reparaciones por fechas | `fecha_inicio`, `fecha_fin`, `tecnico_id`, `formato=csv` | `200 OK` (JSON o CSV) |

---

### 3.11 ADM-1: Gestión de Usuarios (`/usuarios`) – Administración
* **Propósito:** Control administrativo de las cuentas de operadores, asignación de roles y desbloqueo de usuarios (RNF-15 a RNF-23).
* **Roles autorizados:** **Administrador exclusivo** (Técnicos y Responsables reciben `403 Forbidden`).
* **Componentes visuales:**
  * Tabla de usuarios: Nombre de usuario, Nombre completo, Correo electrónico institucional, Perfil/Rol (`administrador`, `tecnico`, `responsable`), Estado (`activo` / `inactivo`), Intentos fallidos y Último acceso.
  * Formulario *"Crear Usuario"*: Nombre de usuario, nombre completo, correo, contraseña inicial (mínimo 10 caracteres alfanuméricos, RNF-17) y rol.
  * **Confidencialidad:** La contraseña **NUNCA** se muestra ni se incluye `password_hash` en la vista o en las respuestas de la API (RNF-16).
  * Acciones por fila: *"Editar Perfil"*, *"Desactivar / Activar Cuenta"* y *"Desbloquear"* (resetea intentos fallidos tras bloqueo por 5 fallos, RNF-18).
* **Operaciones CRUD:**
  * **Create:** Alta de nuevas cuentas de usuario.
  * **Read:** Listado de usuarios y detalle de cuenta.
  * **Update / Patch:** Modificación de datos de perfil, rol y estado activo.
  * **Delete:** Desactivación lógica o borrado físico de cuentas.
* **Endpoints consumidos:**

| Método | Endpoint REST | Rol | Descripción | Payload / Parámetros | Respuestas HTTP |
|:---:|---|:---:|---|---|:---:|
| `GET` | `/api/usuarios` (`/usuarios`) | **Admin** | Listar operadores (sin hash) | `rol_id`, `activo` | `200 OK`, `403 Forbidden` |
| `POST` | `/api/usuarios` (`/usuarios`) | **Admin** | Crear nueva cuenta | `{"nombre_usuario", "nombre_completo", "correo_electronico", "rol_id", "password": "...", "activo": true}` | `201 Created`, `400`, `409 Conflict` |
| `PATCH` | `/api/usuarios/{id}/estado`<br>`(PATCH /usuarios/{id})` | **Admin** | Alternar estado activo | `{"activo": false}` | `200 OK`, `404 Not Found` |
| `POST` | `/api/usuarios/{id}/desbloquear`<br>`(PATCH /usuarios/{id})` | **Admin** | Desbloquear cuenta bloqueada | `{"activo": true, "intentos_fallidos": 0, "bloqueado_hasta": null}` | `200 OK` |
| `DELETE` | `/api/usuarios/{id}` (`/usuarios/{id}`) | **Admin** | Eliminar operador | `id` en ruta | `200 OK` / `204` |

---

### 3.12 ADM-2: Bitácora de Auditoría (`/auditoria`) – Trazabilidad
* **Propósito:** Supervisión forense inmutable de eventos críticos de seguridad y cambios de estado en la plataforma (RNF-24 a RNF-27).
* **Roles autorizados:** **Administrador exclusivo**.
* **Componentes visuales:**
  * Buscador y filtros: Por usuario (`usuario_id` o `nombre_usuario`), tipo de operación (`inicio_sesion`, `alta`, `modificacion`, `baja_logica`, `cambio_estado`, `asignacion`, `exportacion_reporte`), resultado (`exitoso` / `fallido`) y rango de fechas.
  * Tabla de eventos: Marca temporal precisa, Usuario, Operación ejecutada, Entidad/Tabla afectada, ID de registro impactado, Resultado (badge verde/rojo), Dirección IP origen y Detalle contextual descriptivo (sin tokens ni contraseñas, RNF-25).
  * *Inmutabilidad:* **Sin botones de edición o borrado**; la bitácora es de solo inserción con retención de 12 meses (RNF-26, RNF-27).
* **Operaciones CRUD:** **R** (Read / Consulta de bitácora forense).
* **Endpoints consumidos:**

| Método | Endpoint REST | Rol | Descripción | Parámetros de consulta | Respuestas HTTP |
|:---:|---|:---:|---|---|:---:|
| `GET` | `/api/auditoria` (`/auditoria`) | **Admin** | Consultar eventos de auditoría | `usuario_id`, `operacion`, `resultado`, `_page`, `_limit`, `_sort=fecha_hora` | `200 OK`, `403 Forbidden` |
| `GET` | `/api/auditoria/{id}` (`/auditoria/{id}`) | **Admin** | Detalle de evento forense | `id` en ruta | `200 OK`, `404 Not Found` |

---

## 4. Matriz de control de acceso por pantalla y rol (RBAC)

De acuerdo con la especificación de `REQUISITOS_NO_FUNCIONALES.md` (Sección 7) y `ANALISIS_PROYECTO.md`, la siguiente tabla define el nivel de acceso efectivo que la interfaz otorga a cada perfil:

| Pantalla / Módulo | Ruta de Vista | Administrador | Técnico | Responsable de Tecnología |
|---|---|:---:|:---:|:---:|
| **P0: Inicio de Sesión** | `/login` | Acceso | Acceso | Acceso |
| **P0-D: Dashboard** | `/dashboard` | Total | Total | Total |
| **P1: Inventario de Equipos** | `/equipos` | **Total (C-R-U-D)** | Lectura (R) | Lectura (R) |
| **P2: Redes y Grupos** | `/redes-grupos` | **Total (C-R-U-D)** | Lectura (R) | Lectura (R) |
| **P3: Puertos y Conexiones** | `/puertos-conexiones` | **Total (C-R-U-D)** | Lectura (R) | Lectura (R) |
| **P4: Configuración de Revisiones** | `/configuraciones-revision`| **Total (C-R-U-D)** | Lectura (R) | Lectura (R) |
| **P5: Resultados de Revisión** | `/resultados-revision` | **Lectura + Sondeo Manual (C-R)**| **Lectura + Sondeo Manual (C-R)**| Lectura (R) |
| **P6: Bandeja de Avisos** | `/avisos` | **Total (R + Triaje/Conversión)**| Lectura (R) | Lectura (R) |
| **P7: Problemas y Reparaciones** | `/problemas-reparaciones` | **Total (C-R-U-D)** | **Apertura + Reparaciones (C-R-U)**| Lectura (R) |
| **P8: Reportes y Exportación CSV**| `/reportes` | **Total (R + Exportar)** | **Total (R + Exportar)** | **Total (R + Exportar)** |
| **ADM-1: Gestión de Usuarios** | `/usuarios` | **Total (C-R-U-D)** | *Sin acceso (403)* | *Sin acceso (403)* |
| **ADM-2: Bitácora de Auditoría** | `/auditoria` | **Lectura Forense (R)** | *Sin acceso (403)* | *Sin acceso (403)* |

*Leyenda:*  
* **C:** Crear nuevos registros.  
* **R:** Consultar, filtrar y previsualizar registros.  
* **U:** Modificar atributos o avanzar estados en el flujo de negocio.  
* **D:** Eliminar registros físicamente o ejecutar baja lógica.

---

## 5. Matriz cruzada de operaciones CRUD y endpoints consumidos

Esta matriz consolida la relación directa entre entidad, pantalla de interfaz, operación CRUD, verbo HTTP y endpoint de la API REST / JSON Server:

| Recurso / Entidad | Pantalla Origen | Operación CRUD | Método HTTP | Endpoint REST (`/api` / JSON Server) | Roles Autorizados |
|---|---|:---:|:---:|---|:---:|
| `usuario` (Sesión) | P0: Login | Login | `POST` | `/api/auth/login` (`/usuarios?nombre_usuario=...`) | Público |
| `equipo` | P1: Equipos | Read (Listar) | `GET` | `/api/equipos` (`/equipos`) | Admin, Téc, Resp |
| `equipo` | P1: Equipos | Read (Detalle) | `GET` | `/api/equipos/{id}` (`/equipos/{id}`) | Admin, Téc, Resp |
| `equipo` | P1: Equipos | Create (Alta) | `POST` | `/api/equipos` (`/equipos`) | **Admin** |
| `equipo` | P1: Equipos | Update (Edición) | `PUT` | `/api/equipos/{id}` (`/equipos/{id}`) | **Admin** |
| `equipo` | P1: Equipos | Patch (Baja lógica) | `PATCH` | `/api/equipos/{id}/baja` (`/equipos/{id}`) | **Admin** |
| `equipo` | P1: Equipos | Delete (Físico) | `DELETE` | `/api/equipos/{id}` (`/equipos/{id}`) | **Admin** |
| `red` | P2: Redes y Grupos | Read (Listar) | `GET` | `/api/redes` (`/redes`) | Admin, Téc, Resp |
| `red` | P2: Redes y Grupos | Create (Alta) | `POST` | `/api/redes` (`/redes`) | **Admin** |
| `red` | P2: Redes y Grupos | Update (Modificar) | `PUT`/`PATCH` | `/api/redes/{id}` (`/redes/{id}`) | **Admin** |
| `red` | P2: Redes y Grupos | Delete (Eliminar) | `DELETE` | `/api/redes/{id}` (`/redes/{id}`) | **Admin** |
| `grupo` | P2: Redes y Grupos | Read (Listar) | `GET` | `/api/grupos` (`/grupos`) | Admin, Téc, Resp |
| `grupo` | P2: Redes y Grupos | Create (Alta) | `POST` | `/api/grupos` (`/grupos`) | **Admin** |
| `grupo` | P2: Redes y Grupos | Update (Modificar) | `PUT`/`PATCH` | `/api/grupos/{id}` (`/grupos/{id}`) | **Admin** |
| `grupo` | P2: Redes y Grupos | Delete (Eliminar) | `DELETE` | `/api/grupos/{id}` (`/grupos/{id}`) | **Admin** |
| `puerto` | P3: Conexiones | Read (Listar) | `GET` | `/api/puertos` (`/puertos`) | Admin, Téc, Resp |
| `puerto` | P3: Conexiones | Create (Alta) | `POST` | `/api/puertos` (`/puertos`) | **Admin** |
| `puerto` | P3: Conexiones | Update (Estado) | `PATCH` | `/api/puertos/{id}` (`/puertos/{id}`) | **Admin** |
| `conexion` | P3: Conexiones | Read (Listar) | `GET` | `/api/conexiones` (`/conexiones`) | Admin, Téc, Resp |
| `conexion` | P3: Conexiones | Create (Enlace) | `POST` | `/api/conexiones` (`/conexiones`) | **Admin** |
| `conexion` | P3: Conexiones | Patch (Desactivar) | `PATCH` | `/api/conexiones/{id}/desactivar` (`/conexiones/{id}`) | **Admin** |
| `configuracion_revision` | P4: Config. Rev. | Read (Listar) | `GET` | `/api/configuraciones-revision` (`/configuraciones-revision`) | Admin, Téc, Resp |
| `configuracion_revision` | P4: Config. Rev. | Create (Programar) | `POST` | `/api/configuraciones-revision` (`/configuraciones-revision`) | **Admin** |
| `configuracion_revision` | P4: Config. Rev. | Update (Ajustar) | `PUT` | `/api/configuraciones-revision/{id}` (`/configuraciones-revision/{id}`) | **Admin** |
| `configuracion_revision` | P4: Config. Rev. | Patch (Pausar/Reanudar) | `PATCH` | `/api/configuraciones-revision/{id}/estado` (`/configuraciones-revision/{id}`) | **Admin** |
| `resultado_revision` | P5: Resultados | Read (Historial) | `GET` | `/api/resultados-revision` (`/resultados-revision`) | Admin, Téc, Resp |
| `resultado_revision` | P5: Resultados | Create (Manual) | `POST` | `/api/resultados-revision` (`/resultados-revision`) | **Admin, Técnico** |
| `aviso` | P6: Avisos | Read (Listar) | `GET` | `/api/avisos` (`/avisos`) | Admin, Téc, Resp |
| `aviso` | P6: Avisos | Patch (Reconocer) | `PATCH` | `/api/avisos/{id}/reconocer` (`/avisos/{id}`) | **Admin** |
| `aviso` | P6: Avisos | Patch (Descartar) | `PATCH` | `/api/avisos/{id}/descartar` (`/avisos/{id}`) | **Admin** |
| `aviso` / `problema` | P6 → P7 | Convertir en avería | `POST` | `/api/avisos/{id}/convertir-problema` (`/problemas`) | **Admin** |
| `problema` | P7: Problemas | Read (Listar) | `GET` | `/api/problemas` (`/problemas`) | Admin, Téc, Resp |
| `problema` | P7: Problemas | Create (Manual) | `POST` | `/api/problemas` (`/problemas`) | **Admin, Técnico** |
| `problema` | P7: Problemas | Patch (Asignar) | `PATCH` | `/api/problemas/{id}/asignar` (`/problemas/{id}`) | **Admin** |
| `problema` | P7: Problemas | Patch (Resolver) | `PATCH` | `/api/problemas/{id}/resolver` (`/problemas/{id}`) | **Admin, Téc (asignado)** |
| `problema` | P7: Problemas | Patch (Cerrar) | `PATCH` | `/api/problemas/{id}/cerrar` (`/problemas/{id}`) | **Admin** |
| `problema` | P7: Problemas | Patch (Reabrir) | `PATCH` | `/api/problemas/{id}/reabrir` (`/problemas/{id}`) | **Admin** |
| `reparacion` | P7: Reparaciones | Read (Listar) | `GET` | `/api/reparaciones` (`/reparaciones`) | Admin, Téc, Resp |
| `reparacion` | P7: Reparaciones | Create (Informe) | `POST` | `/api/reparaciones` (`/reparaciones`) | **Admin, Téc (asignado)** |
| `reporte` (Inventario) | P8: Reportes | Read / CSV | `GET` | `/api/reportes/inventario` (`/equipos?formato=csv`) | Admin, Téc, Resp |
| `reporte` (Problemas) | P8: Reportes | Read / CSV | `GET` | `/api/reportes/problemas-pendientes` (`/problemas?formato=csv`) | Admin, Téc, Resp |
| `reporte` (Reparaciones) | P8: Reportes | Read / CSV | `GET` | `/api/reportes/reparaciones` (`/reparaciones?formato=csv`) | Admin, Téc, Resp |
| `usuario` | ADM-1: Usuarios | Read (Listar) | `GET` | `/api/usuarios` (`/usuarios`) | **Admin** |
| `usuario` | ADM-1: Usuarios | Create (Crear) | `POST` | `/api/usuarios` (`/usuarios`) | **Admin** |
| `usuario` | ADM-1: Usuarios | Update (Modificar) | `PUT`/`PATCH` | `/api/usuarios/{id}` (`/usuarios/{id}`) | **Admin** |
| `usuario` | ADM-1: Usuarios | Patch (Estado/Desbloqueo) | `PATCH`/`POST`| `/api/usuarios/{id}/desbloquear` (`/usuarios/{id}`) | **Admin** |
| `auditoria` | ADM-2: Auditoría | Read (Bitácora) | `GET` | `/api/auditoria` (`/auditoria`) | **Admin** |

---

## 6. Manejo de estados de respuesta y directrices técnicas

1. **Respuestas de error estructuradas (RNF-01):**  
   Cuando la API retorna códigos `400 Bad Request` o `409 Conflict`, la interfaz de usuario resalta de inmediato en rojo los campos señalados en el arreglo `errores` y coloca el texto de ayuda explicativo directamente debajo del control de entrada, orientando al usuario a la solución del error sin desplegar códigos internos ni trazas de excepciones de base de datos.
2. **Alertas y feedback no bloqueante:**  
   Para operaciones exitosas (`200 OK`, `201 Created`), se despliega una notificación flotante (*toast*) accesible en la esquina superior derecha que expira en 4 segundos, refrescando automáticamente la tabla o vista subyacente.
3. **Cortesía en reportes y listas vacías (RF-33):**  
   Cuando una consulta o filtro no devuelva registros, la tabla muestra un panel descriptivo: *"No se encontraron registros que coincidan con los criterios de búsqueda"*, preservando la estructura visual sin emitir errores `404` ni alertas falsas.
4. **Protección de rutas en cliente y servidor:**  
   Si un usuario con rol `tecnico` o `responsable` intenta acceder directamente a las vistas `/usuarios` o `/auditoria`, el cliente redirige a `/dashboard` y muestra un aviso: *"Acceso denegado: Se requieren privilegios de Administrador (RNF-21)"*.
