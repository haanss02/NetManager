# Modelo de Datos

**Proyecto:** NetManager – Sistema para administrar y revisar el estado de una red  
**Carrera:** Administración de Redes y Comunicaciones · Tecsup · Programación con Inteligencia Artificial  
**Etapa:** Diseño de Base de Datos – Modelo Conceptual y Lógico  
**Documento base:** `ANALISIS_PROYECTO.md`, `REQUISITOS_FUNCIONALES.md` (RF-01 a RF-33) y `REQUISITOS_NO_FUNCIONALES.md` (RNF-01 a RNF-30).

---

## 1. Entidades identificadas

El modelo de datos conceptual y lógico de **NetManager** se compone de **13 entidades**, organizadas en cuatro áreas operativas que responden directamente a los requisitos funcionales y no funcionales del sistema.

### 1.1 Módulo de Infraestructura de Red y Equipamiento
* **`red`**: Representa las subredes lógicas IPv4 de la organización. Justificada por **RF-05**, **RF-06** y **RF-08** (Proceso P2).
* **`grupo`**: Representa la agrupación física u organizacional de los equipos (áreas, oficinas o departamentos). Justificada por **RF-07** y **RF-08** (Proceso P2).
* **`equipo`**: Entidad central del inventario; representa los dispositivos de red supervisados (*router*, *switch*, *servidor*, *punto_acceso_wifi*). Justificada por **RF-01**, **RF-02**, **RF-03** y **RF-04** (Proceso P1).
* **`puerto`**: Modela los puntos de conexión física o lógica de cada equipo. Justificada por **RF-09** y **RF-11** (Proceso P3).
* **`conexion`**: Modela los enlaces físicos o inalámbricos entre dos puertos pertenecientes a equipos distintos. Justificada por **RF-10**, **RF-11** y **RF-12** (Proceso P3).

### 1.2 Módulo de Monitoreo y Supervisión de Estado
* **`configuracion_revision`**: Parámetros de monitoreo periódico asignados a cada equipo activo (frecuencia en minutos, método ICMP ping y umbral de fallos consecutivos). Justificada por **RF-13**, **RF-14** y **RF-15** (Proceso P4).
* **`resultado_revision`**: Registro histórico inmutable de las pruebas de respuesta (automáticas o manuales) por equipo. Justificada por **RF-16**, **RF-17**, **RF-18** y **RNF-10** (Proceso P5).
* **`aviso`**: Alertas tempranas generadas automáticamente por el sistema al alcanzar el umbral de fallos consecutivos sin respuesta, pendientes de atención administrativa. Justificada por **RF-19**, **RF-20**, **RF-21** y **RF-22** (Proceso P6).

### 1.3 Módulo de Gestión de Fallas y Mantenimiento Correctivo
* **`problema`**: Registro formal de una falla confirmada en un equipo, originada manualmente o derivada de un aviso, sujeta a asignación y seguimiento. Justificada por **RF-23**, **RF-24**, **RF-27**, **RF-28** y **RF-29** (Proceso P7).
* **`reparacion`**: Intervenciones técnicas ejecutadas por el técnico asignado sobre un problema específico para subsanar la incidencia. Justificada por **RF-25**, **RF-26**, **RF-27** y **RF-29** (Proceso P7).

### 1.4 Módulo de Seguridad, Control de Acceso y Trazabilidad
* **`rol`**: Define los niveles de autorización y permisos del sistema (`administrador`, `tecnico`, `responsable`). Justificada por **RNF-21**, **RNF-22** y `ANALISIS_PROYECTO.md` (Sección 6, Decisión 2).
* **`usuario`**: Cuentas de acceso autenticado para los operadores del sistema. Justificada por **RNF-15** a **RNF-20**, **RNF-21** a **RNF-23** y `ANALISIS_PROYECTO.md` (Sección 6, Decisiones 2 y 3).
* **`auditoria`**: Bitácora inmutable de eventos de seguridad y operaciones transaccionales relevantes. Justificada por **RNF-24**, **RNF-25**, **RNF-26**, **RNF-27** y **RNF-10**.

> **Nota sobre entidades y propuestas:**  
> Todas las entidades anteriores cuentan con respaldo normativo estricto en los requisitos del proyecto. La entidad intermedia `usuario_rol` se documenta en la sección 3 como **[Propuesta IA]** para extensibilidad a roles múltiples, manteniéndose en la v1 la asignación directa de 1 rol por usuario conforme a la Decisión 2 confirmada en el análisis.

---

## 2. Diccionario de datos

A continuación se detalla cada entidad con sus atributos, tipos de datos conceptuales (*texto, entero, decimal, fecha, hora, booleano*), obligatoriedad, unicidad y reglas de validación de negocio.

### 2.1 Entidad: `red`
Representa el direccionamiento de red IPv4 organizacional.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial autonumérico único de la red. |
| `nombre` | texto | - | Sí | Sí | Nombre descriptivo único de la red (ej. "Red Servidores", "Red Administrativa"). |
| `direccion_red` | texto | - | Sí | Sí | Dirección base IPv4 válida (ej. "192.168.10.0"). No debe solaparse con otras redes (RF-06). |
| `prefijo` | entero | - | Sí | No | Longitud de máscara CIDR. Rango permitido: 8 a 30 (ej. 24 para /24). |
| `descripcion` | texto | - | No | No | Explicación del alcance o uso previsto de la subred. |
| `fecha_creacion` | fecha y hora | - | Sí | No | Marca temporal del registro en el sistema. |

### 2.2 Entidad: `grupo`
Agrupación física o funcional de equipos (oficinas, plantas o áreas de trabajo).

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial autonumérico único del grupo. |
| `nombre` | texto | - | Sí | Sí | Nombre único de la oficina o área (ej. "Operaciones", "Sistemas", "Ventas") (RF-07). |
| `descripcion` | texto | - | No | No | Descripción de las actividades o ubicación del grupo. |
| `fecha_creacion` | fecha y hora | - | Sí | No | Marca temporal del registro en el sistema. |

### 2.3 Entidad: `equipo`
Inventario de dispositivos de comunicaciones y servidores supervisados.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial autonumérico único del equipo. |
| `nombre` | texto | - | Sí | Sí | Nombre identificador único en toda la red (ej. "RTR-CORE-01", "SW-PISO2-A") (RF-02a). |
| `tipo` | texto | - | Sí | No | Valores estrictos: `'router'`, `'switch'`, `'servidor'`, `'punto_acceso_wifi'` (Decisión 6). |
| `direccion_ip` | texto | - | Sí | Sí* | Dirección IPv4 válida, perteneciente al rango de `red_id`. Única entre equipos no dados de baja (RF-02b, RF-02c, RNF-08). |
| `marca` | texto | - | Sí | No | Fabricante del equipo (ej. "Cisco", "MikroTik", "Dell", "HP"). |
| `modelo` | texto | - | Sí | No | Modelo comercial del fabricante (ej. "Catalyst 2960", "PowerEdge R740"). |
| `numero_serie` | texto | - | No | Sí* | Número de serie asignado en fábrica. Opcional, pero único si se ingresa. |
| `ubicacion` | texto | - | Sí | No | Ubicación física en la empresa (ej. "Rack Principal - Sala de Servidores"). |
| `estado` | texto | - | Sí | No | Valores permitidos: `'activo'`, `'inactivo'`, `'en_mantenimiento'`, `'dado_de_baja'` (Decisión 5). |
| `red_id` | entero | FK | Sí | No | Referencia a `red(id)`. Cada equipo pertenece a una sola red (Decisión 8). |
| `grupo_id` | entero | FK | Sí | No | Referencia a `grupo(id)`. Cada equipo pertenece a un solo grupo (Decisión 8). |
| `fecha_creacion` | fecha y hora | - | Sí | No | Marca temporal de alta del equipo. |
| `fecha_baja` | fecha y hora | - | No | No | Marca temporal de baja lógica. Requerido si el estado pasa a `'dado_de_baja'` (RF-04). |

### 2.4 Entidad: `puerto`
Puntos de interfaz física o lógica de un equipo de red.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial autonumérico del puerto. |
| `equipo_id` | entero | FK | Sí | No | Referencia a `equipo(id)`. El puerto pertenece a un único equipo. |
| `nombre` | texto | - | Sí | Sí* | Nombre o designación de la interfaz (ej. "GigabitEthernet0/1", "eth0", "wlan0"). Único dentro del equipo (RF-09, RF-75a). |
| `tipo_interfaz` | texto | - | Sí | No | Tipo de puerto: `'fast_ethernet'`, `'gigabit_ethernet'`, `'fibra_optica'`, `'inalambrica'`. |
| `estado` | texto | - | Sí | No | Estado administrativo del puerto: `'activo'`, `'inactivo'`, `'deshabilitado'`. |
| `fecha_creacion` | fecha y hora | - | Sí | No | Marca temporal de registro del puerto. |

### 2.5 Entidad: `conexion`
Enlace físico o inalámbrico entre dos puertos de equipos distintos.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial autonumérico de la conexión. |
| `puerto_origen_id` | entero | FK | Sí | Sí* | Referencia a `puerto(id)` emisor. Único entre conexiones activas (un puerto solo admite 1 conexión activa, RF-75b). |
| `puerto_destino_id` | entero | FK | Sí | Sí* | Referencia a `puerto(id)` receptor. Único entre conexiones activas. Distinto de `puerto_origen_id`. |
| `tipo_medio` | texto | - | Sí | No | Medio de transmisión: `'cobre'`, `'fibra'`, `'inalambrico'` (RF-10, RF-73). |
| `estado` | texto | - | Sí | No | Estado del enlace: `'activa'`, `'inactiva'`. Desactivación lógica para conservar historial (RF-12, RF-75e). |
| `fecha_conexion` | fecha y hora | - | Sí | No | Fecha y hora en que se estableció o registró el enlace. |
| `fecha_desconexion` | fecha y hora | - | No | No | Fecha y hora de desactivación lógica del enlace (RF-12). |

*Reglas de integridad de negocio para `conexion`:*
1. `puerto_origen_id != puerto_destino_id`.
2. Los puertos origen y destino deben pertenecer a equipos diferentes (`equipo_origen != equipo_destino`, RF-75c).
3. No se permite conectar equipos en estado `'dado_de_baja'` (RF-75d).

### 2.6 Entidad: `configuracion_revision`
Parámetros de supervisión automatizada por equipo activo.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial de la configuración. |
| `equipo_id` | entero | FK | Sí | Sí | Referencia a `equipo(id)`. Cardinalidad 1:1; máximo una configuración por equipo (RF-14, RF-93a). Solo equipos `'activo'`. |
| `frecuencia_minutos` | entero | - | Sí | No | Intervalo de ejecución periódica en minutos. Rango válido: 1 a 1440 (RF-14, RF-93b). |
| `metodo` | texto | - | Sí | No | Método de comprobación de red. Fijado en `'ping'` (ICMP) en la v1 (Decisión 1). |
| `fallos_consecutivos_aviso` | entero | - | Sí | No | Umbral de fallos sin respuesta para emitir aviso. Rango: 1 a 10. Valor por defecto: 3 (Decisión 5). |
| `activa` | booleano | - | Sí | No | Habilitación de la revisión: `true` (activa), `false` (pausada). Se suspende si el equipo cambia de estado (RF-15). |
| `fecha_creacion` | fecha y hora | - | Sí | No | Fecha y hora de alta de la configuración. |
| `fecha_modificacion` | fecha y hora | - | No | No | Fecha y hora del último cambio en frecuencia o umbrales. |

### 2.7 Entidad: `resultado_revision`
Historial de verificaciones de conectividad (automáticas o manuales).

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial único del resultado. |
| `equipo_id` | entero | FK | Sí | No | Referencia a `equipo(id)` evaluado (RF-16, RF-17). |
| `fecha_hora` | fecha y hora | - | Sí | No | Fecha y hora de ejecución de la prueba. |
| `respondio` | booleano | - | Sí | No | Estado de respuesta: `true` (respondió), `false` (no respondió) (RF-110a). |
| `tiempo_respuesta_ms` | decimal | - | No | No | Latencia en milisegundos. Obligatorio si `respondio = true`, nulo si `respondio = false` (RF-108, RF-115). |
| `origen` | texto | - | Sí | No | Modo de revisión: `'automatico'` (por el sistema) o `'manual'` (por técnico) (RF-116, Decisión 1). |
| `usuario_id` | entero | FK | No | No | Referencia a `usuario(id)`. Obligatorio si `origen = 'manual'`, nulo si `'automatico'` (RF-17). |
| `observacion` | texto | - | No | No | Anotaciones cualitativas del operador técnico en revisiones manuales (RF-17). |

*Inmutabilidad:* Entidad de solo inserción (*append-only*). No se permite `UPDATE` ni `DELETE` bajo ninguna circunstancia (RF-18, RNF-10). Retención de 12 meses (Decisión 10).

### 2.8 Entidad: `aviso`
Alertas generadas por fallos acumulados, previas a la confirmación de avería.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial del aviso. |
| `equipo_id` | entero | FK | Sí | No | Referencia a `equipo(id)` que originó la alerta. |
| `fecha_hora` | fecha y hora | - | Sí | No | Marca temporal de disparo de la alerta (RF-19). |
| `motivo` | texto | - | Sí | No | Texto descriptivo. Debe señalar explícitamente: "Se requiere revisión técnica" (RF-22, RF-127c). |
| `estado` | texto | - | Sí | No | Estados permitidos: `'nuevo'`, `'reconocido'`, `'convertido_en_problema'`, `'descartado'` (RF-21, RF-125). |
| `comentario_descarte` | texto | - | No | No | Obligatorio si el estado transiciona a `'descartado'` (RF-21, RF-127d). |
| `usuario_gestion_id` | entero | FK | No | No | Referencia a `usuario(id)` del Administrador que atendió el aviso (RF-21). |
| `fecha_gestion` | fecha y hora | - | No | No | Fecha y hora en que se reconoció, descartó o convirtió el aviso. |

*Regla de control:* No se puede generar un nuevo aviso para un equipo si ya posee uno en estado `'nuevo'` o `'reconocido'` (RF-20, RF-127b).

### 2.9 Entidad: `problema`
Incidencias o fallas confirmadas que demandan acción técnica y seguimiento.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial del problema. |
| `equipo_id` | entero | FK | Sí | No | Referencia a `equipo(id)` que presenta la avería (RF-23). |
| `descripcion` | texto | - | Sí | No | Detalle claro y conciso de la falla detectada (RF-23). |
| `prioridad` | texto | - | Sí | No | Valores permitidos: `'baja'`, `'media'`, `'alta'`, `'critica'` (RF-23, RF-143). |
| `estado` | texto | - | Sí | No | Ciclo de vida: `'abierto'`, `'asignado'`, `'en_reparacion'`, `'resuelto'`, `'cerrado'` (RF-145a). |
| `origen` | texto | - | Sí | No | Modo de generación: `'manual'` o `'aviso'` (RF-23, RF-143). |
| `aviso_id` | entero | FK | No | Sí | Referencia a `aviso(id)`. Obligatorio si `origen = 'aviso'`, nulo si `'manual'` (RF-23, RF-127e). |
| `usuario_registro_id` | entero | FK | Sí | No | Referencia a `usuario(id)` que dio de alta el problema (Admin o Técnico). |
| `tecnico_asignado_id` | entero | FK | No | No | Referencia a `usuario(id)` con rol `'tecnico'` y cuenta activa. Obligatorio al pasar a `'asignado'` (RF-24, RF-145b). |
| `motivo_reapertura` | texto | - | No | No | Obligatorio si un Administrador reabre un problema en estado `'cerrado'` (RF-28, RF-145e). |
| `fecha_creacion` | fecha y hora | - | Sí | No | Marca temporal de registro del problema. |
| `fecha_cierre` | fecha y hora | - | No | No | Marca temporal en que pasó al estado `'cerrado'` (RF-28). |

### 2.10 Entidad: `reparacion`
Intervenciones físicas o lógicas ejecutadas para solucionar una incidencia.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador secuencial de la reparación. |
| `problema_id` | entero | FK | Sí | No | Referencia a `problema(id)` intervenido (RF-25). |
| `tecnico_id` | entero | FK | Sí | No | Referencia a `usuario(id)` que ejecuta el trabajo. Debe coincidir con `tecnico_asignado_id` (RF-26, RF-145f). |
| `fecha_hora_inicio` | fecha y hora | - | Sí | No | Momento en que inició el trabajo técnico (RF-25). |
| `fecha_hora_fin` | fecha y hora | - | Sí | No | Momento en que culminó la intervención. Validación: `fecha_hora_fin >= fecha_hora_inicio` (RF-26, RF-145d). |
| `acciones_realizadas` | texto | - | Sí | No | Detalle de las acciones efectuadas (cambio de cable, reinicio, parche, etc.). No vacío (RF-25, RF-26). |
| `solucionado` | booleano | - | Sí | No | Indicador de resolución: `true` (falla resuelta), `false` (falla persiste o requiere repuesto) (RF-143). |
| `fecha_registro` | fecha y hora | - | Sí | No | Marca temporal de ingreso del informe de reparación. |

*Regla de transición:* Un problema no puede pasar al estado `'resuelto'` si no cuenta con al menos un registro en `reparacion` (RF-27, RF-145c).

### 2.11 Entidad: `rol`
Roles de autorización predeterminados del sistema.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador numérico del rol. |
| `nombre` | texto | - | Sí | Sí | Valores estrictos: `'administrador'`, `'tecnico'`, `'responsable'` (RNF-21, Decisión 2). |
| `descripcion` | texto | - | Sí | No | Detalle del alcance de permisos y atribuciones operativas. |
| `fecha_creacion` | fecha y hora | - | Sí | No | Marca temporal de definición del rol. |

### 2.12 Entidad: `usuario`
Operadores autorizados para interactuar con la plataforma.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador autonumérico del usuario. |
| `nombre_usuario` | texto | - | Sí | Sí | Nombre de usuario alfanumérico sin espacios, minúsculas (ej. "admin", "jgarcia") (RNF-15). |
| `nombre_completo` | texto | - | Sí | No | Nombre y apellidos del colaborador. |
| `correo_electronico` | texto | - | Sí | Sí | Correo institucional con formato RFC 5322 válido. |
| `password_hash` | texto | - | Sí | No | Hash criptográfico con sal segura (bcrypt o Argon2). **Nunca en texto plano** (RNF-16). |
| `rol_id` | entero | FK | Sí | No | Referencia a `rol(id)`. Define el perfil de permisos asignado (RNF-21). |
| `activo` | booleano | - | Sí | No | Habilitación de acceso: `true` (activo), `false` (inactivo/bloqueado) (RNF-15). |
| `intentos_fallidos` | entero | - | Sí | No | Contador de intentos fallidos consecutivos de autenticación (0 a 5) (RNF-18). |
| `bloqueado_hasta` | fecha y hora | - | No | No | Marca de tiempo límite de bloqueo temporal (15 min tras 5 intentos fallidos) (RNF-18). |
| `ultimo_acceso` | fecha y hora | - | No | No | Fecha y hora del último inicio de sesión exitoso. |
| `fecha_creacion` | fecha y hora | - | Sí | No | Marca temporal de registro de la cuenta. |

### 2.13 Entidad: `auditoria`
Trazabilidad inmutable de eventos del sistema y cambios de estado.

| Atributo | Tipo Conceptual | Clave | Obligatorio | Único | Regla de validación / Descripción |
|---|---|:---:|:---:|:---:|---|
| `id` | entero | PK | Sí | Sí | Identificador autonumérico único del evento. |
| `fecha_hora` | fecha y hora | - | Sí | No | Marca temporal exacta de la acción registrada (RNF-24). |
| `usuario_id` | entero | FK | No | No | Referencia a `usuario(id)`. Nulo si fue proceso automático o intento no autenticado (RNF-24). |
| `nombre_usuario` | texto | - | No | No | Nombre de usuario reportado en la petición (conserva histórico ante bajas) (RNF-24, RNF-25). |
| `operacion` | texto | - | Sí | No | Acción efectuada: `'inicio_sesion'`, `'cierre_sesion'`, `'alta'`, `'modificacion'`, `'baja_logica'`, `'cambio_estado'`, `'asignacion'`, `'exportacion_reporte'` (RNF-24). |
| `tabla_afectada` | texto | - | No | No | Entidad impactada por la acción (ej. `'equipo'`, `'usuario'`, `'conexion'`). |
| `registro_afectado_id` | entero | - | No | No | Clave primaria del registro intervenido en la entidad correspondiente (RNF-24). |
| `resultado` | texto | - | Sí | No | Resultado de la operación: `'exitoso'`, `'fallido'` (RNF-24). |
| `direccion_ip` | texto | - | No | No | Dirección IPv4 del cliente desde donde se ejecutó la solicitud. |
| `detalles` | texto | - | No | No | Metadatos contextuales en formato JSON o texto descriptivo. **Sin credenciales ni tokens** (RNF-25). |

*Inmutabilidad y retención:* Registro de solo inserción. Prohibido `UPDATE` y `DELETE` desde la aplicación (RNF-10, RNF-26). Período de retención legal y operativa de 12 meses (RNF-27, Decisión 10).

---

## 3. Relaciones y cardinalidades

### 3.1 Identificación de relaciones

| Entidad Origen | Cardinalidad | Entidad Destino | Clave Foránea | Regla de Negocio / Significado |
|---|:---:|---|---|---|
| `red` | 1 : N | `equipo` | `equipo.red_id` | Una red agrupa 0 o muchos equipos; cada equipo pertenece a una única red (Decisión 8). |
| `grupo` | 1 : N | `equipo` | `equipo.grupo_id` | Un grupo contiene 0 o muchos equipos; cada equipo pertenece a un solo grupo (Decisión 8). |
| `equipo` | 1 : 1 | `configuracion_revision` | `configuracion_revision.equipo_id` | Un equipo tiene como máximo 1 configuración de revisión activa; una configuración pertenece a un solo equipo (RF-14). |
| `equipo` | 1 : N | `puerto` | `puerto.equipo_id` | Un equipo dispone de 1 a muchos puertos físicos/lógicos; cada puerto reside en un único equipo (RF-09). |
| `puerto` | 1 : N | `conexion` (origen) | `conexion.puerto_origen_id` | Un puerto puede actuar como extremo de origen en el historial de conexiones; solo una activa a la vez (RF-75b). |
| `puerto` | 1 : N | `conexion` (destino) | `conexion.puerto_destino_id` | Un puerto puede actuar como extremo de destino en el historial de conexiones; solo una activa a la vez (RF-75b). |
| `equipo` | 1 : N | `resultado_revision` | `resultado_revision.equipo_id` | Un equipo acumula múltiples resultados históricos de verificación; cada resultado corresponde a un equipo (RF-16). |
| `usuario` | 1 : N | `resultado_revision` | `resultado_revision.usuario_id` | Un técnico registra 0 o muchas revisiones manuales; la revisión manual almacena al técnico que la efectuó (RF-17). |
| `equipo` | 1 : N | `aviso` | `aviso.equipo_id` | Un equipo genera 0 o muchos avisos; cada aviso pertenece a un solo equipo (RF-19). |
| `usuario` | 1 : N | `aviso` | `aviso.usuario_gestion_id` | Un Administrador gestiona (reconoce/descarta/convierte) 0 o muchos avisos (RF-21). |
| `aviso` | 1 : 1 | `problema` | `problema.aviso_id` | Un aviso puede convertirse en a lo sumo 1 problema; un problema puede tener su origen en un aviso (RF-23, RF-127e). |
| `equipo` | 1 : N | `problema` | `problema.equipo_id` | Un equipo puede registrar 0 o muchas incidencias; cada problema concierne a un solo equipo (RF-23). |
| `usuario` | 1 : N | `problema` (registro) | `problema.usuario_registro_id` | Un usuario (Admin o Técnico) registra 0 o muchos problemas (RF-23). |
| `usuario` | 1 : N | `problema` (asignado) | `problema.tecnico_asignado_id` | Un técnico activo puede tener asignados 0 o muchos problemas abiertos o en curso (RF-24). |
| `problema` | 1 : N | `reparacion` | `reparacion.problema_id` | Un problema requiere 1 a muchas reparaciones antes de resolverse; cada reparación pertenece a un problema (RF-25, RF-27). |
| `usuario` | 1 : N | `reparacion` | `reparacion.tecnico_id` | Un técnico ejecuta 0 o muchas reparaciones sobre problemas asignados (RF-25). |
| `rol` | 1 : N | `usuario` | `usuario.rol_id` | Un rol es asignado a 0 o muchos usuarios; cada usuario posee exactamente 1 rol en la v1 (Decisión 2). |
| `usuario` | 1 : N | `auditoria` | `auditoria.usuario_id` | Un usuario genera múltiples eventos de auditoría por sus operaciones en la aplicación (RNF-24). |

---

### 3.2 Resolución formal de relaciones N:M

En el análisis conceptual de redes y sistemas emergen dos relaciones de naturaleza muchos a muchos (N:M):

#### Caso 1: Topología de red e interconexión entre equipos (`equipo` ↔ `equipo`)
* **Problema conceptual:** En una red informática, un equipo (como un switch o router) se interconecta con múltiples equipos simultáneamente, y estos a su vez se conectan entre sí, formando una malla topológica de cardinalidad N:M.
* **Resolución lógica implementada:** La relación N:M se resuelve descomponiéndola en dos niveles normalizados:
  1. Se incorpora la entidad débil por existencia `puerto` vinculada a `equipo` con cardinalidad `1:N`.
  2. Se incorpora la entidad intermedia asociativa `conexion`, que formaliza el enlace punto a punto vinculando dos puertos específicos mediante dos claves foráneas: `puerto_origen_id` y `puerto_destino_id`.
  * *Resultado:* Se garantiza soporte para múltiples enlaces entre dispositivos, asignación de atributos propios del enlace (`tipo_medio`, `estado`, `fecha_conexion`, `fecha_desconexion`) y cumplimiento de las restricciones de negocio (RF-75b: un puerto físico solo admite una conexión activa; RF-75c: ambos puertos deben pertenecer a equipos diferentes).

```
[ equipo ] 1 ----- N [ puerto ] 1 (origen)  --- 0..1 [ conexion ]
                                1 (destino) --- 0..1 [          ]
```

#### Caso 2: Asignación de permisos y perfiles (`usuario` ↔ `rol`)
* **Análisis de requerimientos:** En sistemas de gestión de accesos basados en roles (RBAC amplio), un usuario puede desempeñar múltiples roles y un rol agrupa a múltiples usuarios (N:M).
* **Decisión en NetManager v1:** La regla de negocio confirmada en la **Decisión 2** (sección 6 de `ANALISIS_PROYECTO.md`) establece taxativamente tres perfiles excluyentes: `administrador`, `tecnico` y `responsable`. Cada cuenta creada en la v1 posee un único rol funcional. Por ende, la cardinalidad es estrictamente **1:N** (`rol` 1 : N `usuario`), implementada mediante la clave foránea `usuario.rol_id`.
* **[Propuesta IA] (Extensibilidad v2):** Si en fases futuras de madurez del proyecto se autoriza que un mismo colaborador actúe como Técnico y Responsable simultáneamente sin alternar cuentas, la relación N:M se resolverá introduciendo la entidad asociativa intermedia `usuario_rol`:
  * `usuario_rol`: `id` (PK), `usuario_id` (FK), `rol_id` (FK), `fecha_asignacion` (fecha y hora).

---

## 4. Diagrama entidad-relación

A continuación se presenta el diagrama entidad-relación lógico completo en sintaxis Mermaid (`erDiagram`), ilustrando las 13 entidades, sus atributos clave y las cardinalidades de cada asociación.

```mermaid
erDiagram
    ROL ||--o{ USUARIO : "asigna perfil a"
    USUARIO ||--o{ AUDITORIA : "origina accion en"
    
    RED ||--o{ EQUIPO : "contiene"
    GRUPO ||--o{ EQUIPO : "agrupa fisicamente"
    
    EQUIPO ||--o| CONFIGURACION_REVISION : "posee programacion"
    EQUIPO ||--o{ PUERTO : "tiene interfaces"
    
    PUERTO ||--o{ CONEXION : "extremo origen de"
    PUERTO ||--o{ CONEXION : "extremo destino de"
    
    EQUIPO ||--o{ RESULTADO_REVISION : "es evaluado en"
    USUARIO ||--o{ RESULTADO_REVISION : "registra manualmente"
    
    EQUIPO ||--o{ AVISO : "dispara alertas en"
    USUARIO ||--o{ AVISO : "atiende o descarta"
    
    AVISO ||--o| PROBLEMA : "convierte en averia"
    EQUIPO ||--o{ PROBLEMA : "presenta falla en"
    USUARIO ||--o{ PROBLEMA : "reporta apertura de"
    USUARIO ||--o{ PROBLEMA : "tiene asignado"
    
    PROBLEMA ||--o{ REPARACION : "demanda ejecucion de"
    USUARIO ||--o{ REPARACION : "ejecuta y documenta"

    ROL {
        int id PK
        string nombre
        string descripcion
        timestamp fecha_creacion
    }

    USUARIO {
        int id PK
        string nombre_usuario
        string nombre_completo
        string correo_electronico
        string password_hash
        int rol_id FK
        boolean activo
        int intentos_fallidos
        timestamp bloqueado_hasta
        timestamp ultimo_acceso
        timestamp fecha_creacion
    }

    RED {
        int id PK
        string nombre
        string direccion_red
        int prefijo
        string descripcion
        timestamp fecha_creacion
    }

    GRUPO {
        int id PK
        string nombre
        string descripcion
        timestamp fecha_creacion
    }

    EQUIPO {
        int id PK
        string nombre
        string tipo
        string direccion_ip
        string marca
        string modelo
        string numero_serie
        string ubicacion
        string estado
        int red_id FK
        int grupo_id FK
        timestamp fecha_creacion
        timestamp fecha_baja
    }

    PUERTO {
        int id PK
        int equipo_id FK
        string nombre
        string tipo_interfaz
        string estado
        timestamp fecha_creacion
    }

    CONEXION {
        int id PK
        int puerto_origen_id FK
        int puerto_destino_id FK
        string tipo_medio
        string estado
        timestamp fecha_conexion
        timestamp fecha_desconexion
    }

    CONFIGURACION_REVISION {
        int id PK
        int equipo_id FK
        int frecuencia_minutos
        string metodo
        int fallos_consecutivos_aviso
        boolean activa
        timestamp fecha_creacion
        timestamp fecha_modificacion
    }

    RESULTADO_REVISION {
        int id PK
        int equipo_id FK
        timestamp fecha_hora
        boolean respondio
        decimal tiempo_respuesta_ms
        string origen
        int usuario_id FK
        string observacion
    }

    AVISO {
        int id PK
        int equipo_id FK
        timestamp fecha_hora
        string motivo
        string estado
        string comentario_descarte
        int usuario_gestion_id FK
        timestamp fecha_gestion
    }

    PROBLEMA {
        int id PK
        int equipo_id FK
        string descripcion
        string prioridad
        string estado
        string origen
        int aviso_id FK
        int usuario_registro_id FK
        int tecnico_asignado_id FK
        string motivo_reapertura
        timestamp fecha_creacion
        timestamp fecha_cierre
    }

    REPARACION {
        int id PK
        int problema_id FK
        int tecnico_id FK
        timestamp fecha_hora_inicio
        timestamp fecha_hora_fin
        string acciones_realizadas
        boolean solucionado
        timestamp fecha_registro
    }

    AUDITORIA {
        int id PK
        timestamp fecha_hora
        int usuario_id FK
        string nombre_usuario
        string operacion
        string tabla_afectada
        int registro_afectado_id
        string resultado
        string direccion_ip
        string detalles
    }
```

---

## 5. Matriz CRUD proceso-entidad

La siguiente matriz detalla cómo interactúan los **ocho procesos transaccionales (P1 a P8)** de NetManager y las **operaciones transversales de seguridad** con las entidades del modelo.

*Leyenda de operaciones:*
* **C (Create):** Inserción de nuevos registros.
* **R (Read):** Consulta, búsqueda o lectura de datos.
* **U (Update):** Modificación de registros existentes o transiciones de estado.
* **D (Delete / Desactivación):** Eliminación física restringida o baja lógica controlada.

| Proceso / Flujo del Sistema | `rol` | `usuario` | `red` | `grupo` | `equipo` | `puerto` | `conexion` | `configuracion_revision` | `resultado_revision` | `aviso` | `problema` | `reparacion` | `auditoria` |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **P1. Registrar equipos** (RF-01..04) | - | - | R | R | **C R U D\*** | - | - | - | - | - | - | - | **C** |
| **P2. Registrar redes y grupos** (RF-05..08) | - | - | **C R U D\*** | **C R U D\*** | R | - | - | - | - | - | - | - | **C** |
| **P3. Registrar puertos y conexiones** (RF-09..12) | - | - | - | - | R | **C R U** | **C R U\*** | - | - | - | - | - | **C** |
| **P4. Configurar revisiones** (RF-13..15) | - | - | - | - | R | - | - | **C R U** | - | - | - | - | **C** |
| **P5. Guardar resultados** (RF-16..18) | - | R | - | - | R | - | - | R | **C R\*** | - | - | - | **C** |
| **P6. Registrar avisos** (RF-19..22) | - | R | - | - | R | - | - | R | R | **C R U\*** | - | - | **C** |
| **P7. Registrar problemas y reparaciones** (RF-23..29) | - | R | - | - | R | - | - | - | - | R U | **C R U** | **C R** | **C** |
| **P8. Crear reportes** (RF-30..33) | - | R | R | R | R | R | R | - | R | R | R | R | **C** |
| **Seguridad: Autenticación** (RNF-15..20) | R | **R U** | - | - | - | - | - | - | - | - | - | - | **C** |
| **Seguridad: Gestión de usuarios** (RNF-21..23) | R | **C R U** | - | - | - | - | - | - | - | - | - | - | **C** |
| **Seguridad: Consulta auditoría** (RNF-24..27) | - | R | - | - | - | - | - | - | - | - | - | - | **R** |

### Notas y restricciones de comportamiento transaccional:
1. **`equipo (D*)` en P1:** Prohibida la eliminación física si el equipo posee historial (resultados, avisos, problemas o puertos). La operación `D` corresponde exclusivamente a una **baja lógica** que actualiza `estado = 'dado_de_baja'` y registra `fecha_baja` (RF-04).
2. **`red` y `grupo (D*)` en P2:** La eliminación física (`DELETE`) está condicionada estrictamente a la ausencia de equipos asociados (`ON DELETE RESTRICT`). Si existen equipos vinculados, la acción es abortada por integridad (RF-08).
3. **`conexion (U*)` en P3:** No existe eliminación física de enlaces. Desconectar un enlace implica actualizar `estado = 'inactiva'` y estampar `fecha_desconexion`, preservando la trazabilidad del cableado histórico (RF-12, RF-75e).
4. **`resultado_revision (C R*)` en P5:** Colección estrictamente inmutable (*append-only*). No se implementa ni expone ninguna operación de actualización (`U`) o borrado (`D`) en la capa de datos (RNF-10).
5. **`aviso (U*)` en P6 y P7:** La transición de aviso a problema (P6 → P7) constituye una transacción atómica bajo estándar ACID (RNF-09): el aviso transiciona a `estado = 'convertido_en_problema'` y simultáneamente se crea el registro en `problema` con `aviso_id`, garantizando consistencia total.
6. **`auditoria (C)` en todos los procesos:** Toda mutación de estado exitosa o fallida, así como las exportaciones de reportes en CSV y los inicios de sesión, insertan inmediatamente una fila en `auditoria` (RNF-24).

---

## 6. Decisiones de diseño y preguntas pendientes

### 6.1 Verificación de normalización (3FN)

El modelo de datos fue diseñado siguiendo las reglas formales de normalización relacional:

#### Primera Forma Normal (1FN)
* **Atomicidad:** Todos los atributos almacenan valores elementales e indivisibles. No existen atributos multivaluados ni cadenas compuestas (por ejemplo, las direcciones IPv4 se almacenan en su formato estándar sin agrupar rangos; los técnicos en una reparación son registros individuales).
* **Identificación unívoca:** Cada entidad cuenta con una clave primaria surrogate simple (`id`), garantizando la unicidad de las tuplas sin depender de composiciones heterogéneas.

#### Segunda Forma Normal (2FN)
* **Cumplimiento de 1FN:** Verificado en su totalidad.
* **Dependencia funcional completa:** Al utilizarse identificadores autonuméricos unificados (`id`) como clave primaria en todas las entidades, ningún atributo no clave depende de una parte de la clave. No existen dependencias parciales.

#### Tercera Forma Normal (3FN)
* **Cumplimiento de 2FN:** Verificado en su totalidad.
* **Ausencia de dependencias transitivas:** Ningún atributo no clave depende funcionalmente de otro atributo no clave; todos dependen directa y exclusivamente de la clave primaria de su entidad:
  * En `red`: Se almacena `direccion_red` y `prefijo`. La máscara en notación decimal punteada (ej. `255.255.255.0`) y el rango de broadcast son valores derivados computables en tiempo de ejecución, por lo que **no se almacenan en la base de datos** para evitar redundancias y violaciones a la 3FN.
  * En `equipo`: La relación con su subred y con su área física se formaliza mediante las claves foráneas directas `red_id` y `grupo_id`. No se almacena información redundante del grupo o de la red en la tupla del equipo.
  * En `reparacion`: No se almacena una duración precalculada; el tiempo de intervención se calcula a partir de `fecha_hora_inicio` y `fecha_hora_fin`.

#### Excepciones justificadas / Desnormalizaciones controladas:
* **Atributo `nombre_usuario` en `auditoria`:**  
  * *Análisis:* Teóricamente, `nombre_usuario` podría derivarse mediante un `JOIN` con la tabla `usuario` a través de `usuario_id`.
  * *Justificación arquitectónica:* En auditoría de seguridad forense (RNF-24 y RNF-25), el registro debe ser inmutable y autosuficiente. Si un usuario modifica su nombre o es deshabilitado, la bitácora debe reflejar exactamente el nombre de usuario activo al instante de la acción. Además, para los intentos de inicio de sesión fallidos de cuentas inexistentes, no existe `usuario_id` en la base de datos; registrar `nombre_usuario` permite auditar ataques de fuerza bruta o escaneo de credenciales sin violar la integridad referencial.

---

### 6.2 Decisiones de diseño confirmadas

Conforme a la **Sección 6 de `ANALISIS_PROYECTO.md`**, todas las definiciones de arquitectura y reglas de negocio del sistema se encuentran plenamente ratificadas por el equipo de desarrollo:

1. **Monitoreo Híbrido:** Se ratifica el doble mecanismo de recolección en `resultado_revision`: sondeos automáticos por ping programados y registros manuales asistidos por técnicos en campo (Decisión 1).
2. **Esquema de Roles Cerrado:** Se confirman exactamente tres roles del sistema: `administrador`, `tecnico` y `responsable` (Decisión 2). La entidad `rol` se inicializa con estos tres valores fijos.
3. **Gestión de Accesos Restringida:** La administración de usuarios y perfiles es potestad exclusiva del Administrador (Decisión 3, RNF-21).
4. **Reporte de Averías Exclusivo:** Los trabajadores no cuentan con acceso de registro en la v1; únicamente el Administrador y el Técnico registran problemas en `problema` (Decisión 4).
5. **Umbral de Alerta Configurable:** Se fija en 3 fallos consecutivos sin respuesta por defecto para la emisión automática de un registro en `aviso`, parametrizable individualmente entre 1 y 10 en `configuracion_revision` (Decisión 5).
6. **Tipología Estricta de Dispositivos:** Se valida la lista de equipos autorizados en `equipo.tipo`: `'router'`, `'switch'`, `'servidor'`, `'punto_acceso_wifi'` (Decisión 6).
7. **Protocolo IPv4 Exclusivo:** Se descarta el soporte de IPv6 para la versión v1, optimizando validaciones y expresiones regulares a formato de 32 bits en `red` y `equipo` (Decisión 7).
8. **Pertenencia Unívoca de Red y Grupo:** Cada equipo pertenece estrictamente a una sola subred y a una sola área u oficina (`1:N` desde `red` y `grupo`), descartando modelos N:M complejos en el inventario base (Decisión 8).
9. **Exportación de Reportes a CSV:** Los reportes de inventario, problemas pendientes y reparaciones se generan en pantalla y se descargan en formato estructurado CSV (Decisión 9).
10. **Retención Histórica e Inmutabilidad:** Los resultados de revisión (`resultado_revision`) y los eventos de auditoría (`auditoria`) se conservan de forma inmutable durante un ciclo mínimo de **12 meses**, prohibiéndose cualquier mutación o borrado por interfaz de usuario (Decisión 10).
11. **Mantenimiento Preventivo:** Queda formalmente fuera del alcance de la v1, concentrando el modelo en la atención correctiva de fallas (Decisión 11).
12. **Volumen de Referencia Validado:** El dimensionamiento estructural de la base de datos se planificó para un techo operativo de **500 equipos**, **100 000 resultados de revisión** y **20 usuarios concurrentes** (Decisión 12).

---

### 6.3 Estado de preguntas pendientes

**No existen preguntas pendientes.**  
Todas las inquietudes técnicas, cardinalidades, estructuras de validación y límites funcionales quedaron formalmente resueltos y confirmados en la Etapa 4 (Laboratorio N.º 13). El modelo conceptual y lógico presentado en este documento se encuentra cerrado y listo para proceder con la generación del esquema físico en PostgreSQL (`schema.sql` y `seed.sql`).

---

## 7. Modelo físico

### 7.1 Mapeo de tipos de datos conceptuales a PostgreSQL 17

Para la implementación en PostgreSQL 17, se seleccionaron los tipos de datos nativos más eficientes en términos de almacenamiento, rendimiento y capacidad de validación en el motor.

| Tipo Conceptual | Tipo Físico PostgreSQL | Justificación Técnica de Selección |
|---|---|---|
| **entero (identificador)** | `SERIAL` (`INTEGER` con secuencia) | Generación automática secuencial de claves primarias simples de 4 bytes (-2 147 483 648 a +2 147 483 647), suficiente para el volumen proyectado (500 equipos, 100 000 revisiones anuales). |
| **entero (referencia FK)** | `INTEGER` | Coincidencia exacta de 4 bytes con la clave primaria de la tabla referenciada, optimizando uniones (`JOIN`) y restricciones referenciales. |
| **entero (prefijo red)** | `SMALLINT` | Entero de 2 bytes (rango -32 768 a 32 767) con restricción `CHECK (prefijo BETWEEN 8 AND 30)`, reduciendo huella de memoria para longitudes de máscara CIDR. |
| **entero (frecuencia / fallos)** | `INTEGER` | Representación numérica estándar para métricas de tiempo (minutos) y contadores de intentos fallidos. |
| **texto (código / nombres cortos)** | `VARCHAR(30)` / `VARCHAR(50)` | Longitud variable acotada para roles, estados, marcas, nombres de interfaces y logins, evitando desperdicio de espacio en disco. |
| **texto (nombres / títulos)** | `VARCHAR(100)` / `VARCHAR(120)` | Nombres de equipos, subredes, grupos, nombres completos y correos electrónicos. |
| **texto (dirección IPv4)** | `INET` | Tipo nativo de PostgreSQL para direcciones de red y hosts IPv4 (RFC 4632). Valida sintaxis nativamente y soporta operadores de pertenencia CIDR (`<<=`), cálculo de rangos e indexación GiST/B-tree especializada (`CHECK (family(...) = 4)`). |
| **texto (hash contraseña)** | `VARCHAR(255)` | Longitud suficiente para almacenar hashes seguros con sal generados por algoritmos como bcrypt ($2b$, 60 caracteres) o Argon2id (hasta 128 caracteres) (RNF-16). |
| **texto (descripciones / acciones)** | `TEXT` | Texto de longitud ilimitada optimizado por el motor (TOAST) para motivos de aviso, descripciones de problemas, bitácoras de auditoría y detalles de reparación. |
| **decimal (tiempo de respuesta)** | `NUMERIC(8,2)` | Precisión fija exacta para latencias de red en milisegundos con dos cifras decimales (ej. `12.45` ms), evitando imprecisiones de redondeo de punto flotante. |
| **fecha y hora (marcas temporales)**| `TIMESTAMPTZ` (`TIMESTAMP WITH TIME ZONE`)| Fecha y hora con zona horaria almacenada internamente en UTC (8 bytes), fundamental para correlación forense de eventos en auditoría y sondeos automáticos. |
| **booleano** | `BOOLEAN` | 1 byte nativo (`TRUE`, `FALSE`) para estados binarios (`activo`, `respondio`, `solucionado`). |

---

### 7.2 Decisiones de indexación y optimización

El diseño de índices aborda tanto las restricciones de unicidad complejas del negocio como la meta de rendimiento de responder el 95 % de las transacciones en ≤ 3 segundos con 100 000 revisiones y 500 equipos (RNF-04).

#### 7.2.1 Índices únicos parciales (Reglas de integridad condicional)
1. **Unicidad de IP activa (`idx_equipo_ip_activa`):**
   ```sql
   CREATE UNIQUE INDEX idx_equipo_ip_activa ON equipo (direccion_ip)
   WHERE estado != 'dado_de_baja';
   ```
   *Propósito:* Garantiza que ninguna dirección IP se asigne a más de un equipo en simultáneo mientras no esté dado de baja (RF-02b, RNF-08), permitiendo reutilizar IPs de equipos históricos retirados.
2. **Unicidad de puerto con conexión activa origen (`idx_conexion_puerto_origen_activa`):**
   ```sql
   CREATE UNIQUE INDEX idx_conexion_puerto_origen_activa ON conexion (puerto_origen_id)
   WHERE estado = 'activa';
   ```
   *Propósito:* Impide que un puerto físico actúe como origen de más de una conexión activa a la vez (RF-11, RF-75b).
3. **Unicidad de puerto con conexión activa destino (`idx_conexion_puerto_destino_activa`):**
   ```sql
   CREATE UNIQUE INDEX idx_conexion_puerto_destino_activa ON conexion (puerto_destino_id)
   WHERE estado = 'activa';
   ```
   *Propósito:* Impide que un puerto físico actúe como destino de más de una conexión activa a la vez (RF-11, RF-75b).
4. **Control de duplicidad de alertas abiertas (`idx_aviso_equipo_abierto`):**
   ```sql
   CREATE UNIQUE INDEX idx_aviso_equipo_abierto ON aviso (equipo_id)
   WHERE estado IN ('nuevo', 'reconocido');
   ```
   *Propósito:* Implementa a nivel de base de datos la regla RF-20/RF-127b: no crear un aviso redundante si un equipo ya tiene una alerta abierta en trámite.

#### 7.2.2 Índices B-Tree compuestos para consultas frecuentes (RNF-04, RNF-05, RNF-27)
* **`idx_resultado_revision_equipo_fecha (equipo_id, fecha_hora DESC)`:** Acelera la búsqueda de los últimos sondeos de un equipo para cálculo del umbral de fallos consecutivos y reportes históricos de monitoreo.
* **`idx_problema_estado_prioridad (estado, prioridad)`:** Optimiza la bandeja de incidencias pendientes y la generación del reporte RF-31.
* **`idx_auditoria_usuario_fecha (usuario_id, fecha_hora DESC)`:** Soporta la consulta y filtrado de la bitácora administrativa por operador y período temporal (RNF-27).
* **`idx_reparacion_problema (problema_id)` e `idx_reparacion_fecha_inicio (fecha_hora_inicio)`:** Acelera la consolidación del historial de intervenciones y el reporte RF-32.

---

### 7.3 Comportamiento referencial y reglas de motor (Triggers)

Para blindar las políticas de integridad y seguridad:
1. **Acciones ON DELETE RESTRICT:** Todas las relaciones padre-hijo troncales (`red` → `equipo`, `grupo` → `equipo`, `equipo` → `puerto`, `equipo` → `problema`, `problema` → `reparacion`) utilizan `ON DELETE RESTRICT` impidiendo la eliminación accidental de registros que cuenten con dependencias operativas o historial (RF-04, RF-08).
2. **Acción ON DELETE SET NULL en Auditoría:** La clave foránea `auditoria.usuario_id` utiliza `ON DELETE SET NULL`, preservando la tupla del evento y el atributo desnormalizado `nombre_usuario` aun ante una eventual baja de cuenta (RNF-25).
3. **Inmutabilidad por Trigger:** Se definen los triggers `trg_resultado_revision_inmutable` y `trg_auditoria_inmutable`, los cuales cancelan cualquier intento de `UPDATE` o `DELETE` emitiendo una excepción PL/pgSQL (RNF-10, RNF-26).
4. **Validación de Pertenencia IP-Subred:** El trigger `trg_validar_ip_pertenece_red` utiliza operadores de red nativos (`<<= set_masklen(...)`) para validar en cada alta/modificación que la IP del equipo pertenezca al bloque CIDR de su red asignada (RF-02c).
5. **Validación Topológica de Enlaces:** El trigger `trg_validar_conexion` comprueba que no se conecte un equipo consigo mismo y que ninguno de los dos dispositivos esté dado de baja (RF-11, RF-75c, RF-75d).
6. **Suspensión Automática de Sondeo:** El trigger `trg_suspender_revision_equipo` desactiva automáticamente la configuración de revisión si un equipo pasa a `'en_mantenimiento'` o `'dado_de_baja'` (RF-15, RF-93d).

---

### 7.4 Scripts de implementación en el repositorio

Los artefactos ejecutables en PostgreSQL 17 se encuentran organizados en el directorio `database/`:
* [database/schema.sql](file:///c:/Users/laptop/Desktop/netmanager-proyecto/database/schema.sql): Script DDL completo de creación de tablas, restricciones, índices, funciones PL/pgSQL y triggers de negocio con directivas de reejecución limpia (`DROP ... CASCADE`).
* [database/seed.sql](file:///c:/Users/laptop/Desktop/netmanager-proyecto/database/seed.sql): Script DML con datos de prueba realistas del dominio NetManager (mínimo 5 registros por entidad, contraseñas en hash seguro bcrypt y sincronización de secuencias).
