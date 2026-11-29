# Requisitos Funcionales – NetManager

**Proyecto:** NetManager – Sistema para administrar y revisar el estado de una red
**Etapa 2 – Laboratorio N.º 11**

> Las reglas marcadas con **[SUPUESTO]** dependen de las decisiones provisionales de `ANALISIS_PROYECTO.md` (sección 6). Si el grupo cambia una decisión, se actualiza la regla correspondiente.

## Roles utilizados

| Rol | Descripción |
|---|---|
| **Administrador** | Gestiona datos maestros, configuración, asignaciones y usuarios. |
| **Técnico** | Atiende problemas y registra reparaciones y revisiones manuales. |
| **Responsable** | Responsable de tecnología: consulta y reportes (solo lectura). |

## Resumen de requisitos por proceso

| Proceso | Requisitos |
|---|---|
| P1. Registrar equipos | RF-01 a RF-04 |
| P2. Registrar redes y grupos | RF-05 a RF-08 |
| P3. Registrar puertos y conexiones | RF-09 a RF-12 |
| P4. Configurar revisiones | RF-13 a RF-15 |
| P5. Guardar resultados | RF-16 a RF-18 |
| P6. Registrar avisos | RF-19 a RF-22 |
| P7. Registrar problemas y reparaciones | RF-23 a RF-29 |
| P8. Crear reportes | RF-30 a RF-33 |

---

## P1. Registrar equipos

| Elemento | Detalle |
|---|---|
| **Rol responsable** | Administrador (registra, modifica, da de baja). Técnico y Responsable consultan. |
| **Objetivo** | Mantener un inventario único y actualizado de los equipos de red. |
| **Datos de entrada** | Nombre, tipo (router / switch / servidor / punto de acceso Wi-Fi), dirección IP, marca, modelo, número de serie (opcional), red, grupo, ubicación, estado. |
| **Operaciones** | Registrar, modificar, consultar/buscar, dar de baja. |
| **Reglas de negocio** | (a) El nombre del equipo es único. (b) La dirección IP es única entre equipos que no están dados de baja. (c) La IP debe ser IPv4 válida **[SUPUESTO]** y pertenecer al rango de la red asignada. (d) Cada equipo pertenece a una sola red y un solo grupo **[SUPUESTO]**. (e) Estados permitidos: Activo, Inactivo, En mantenimiento, Dado de baja. (f) Un equipo con historial (resultados, problemas) no se elimina físicamente: se da de baja. |
| **Resultado esperado** | Equipo registrado y disponible para conexiones, revisiones y problemas. |

| ID | Requisito funcional | Criterio de verificación |
|---|---|---|
| RF-01 | El sistema debe permitir al Administrador registrar un equipo ingresando nombre, tipo, dirección IP, red, grupo, ubicación y estado. | Con datos válidos, el equipo queda guardado y aparece en el listado. |
| RF-02 | El sistema debe rechazar el registro o modificación de un equipo con nombre repetido, IP repetida, IP con formato inválido o IP fuera del rango de la red elegida. | Cada uno de los cuatro casos muestra un mensaje de error y no guarda el cambio. |
| RF-03 | El sistema debe permitir consultar y buscar equipos por nombre, tipo, red, grupo o estado. | Una búsqueda por cada filtro devuelve solo los equipos que coinciden. |
| RF-04 | El sistema debe permitir al Administrador dar de baja un equipo (baja lógica) conservando su historial y debe impedir su eliminación física si tiene historial. | El equipo pasa a "Dado de baja", deja de revisarse y sus problemas y resultados anteriores siguen consultables. |

## P2. Registrar redes y grupos

| Elemento | Detalle |
|---|---|
| **Rol responsable** | Administrador. |
| **Objetivo** | Organizar las direcciones de red y separar los equipos por grupos (oficinas o áreas). |
| **Datos de entrada** | Red: nombre, dirección de red, prefijo/máscara, descripción. Grupo: nombre, descripción. |
| **Operaciones** | Registrar, modificar, consultar y eliminar redes y grupos. |
| **Reglas de negocio** | (a) El nombre de red es único; el nombre de grupo es único. (b) La dirección de red debe ser IPv4 válida con prefijo válido **[SUPUESTO]**. (c) Las redes registradas no deben solaparse entre sí. (d) No se puede eliminar una red o un grupo que tenga equipos asignados. |
| **Resultado esperado** | Redes y grupos disponibles para asignar a los equipos. |

| ID | Requisito funcional | Criterio de verificación |
|---|---|---|
| RF-05 | El sistema debe permitir al Administrador registrar una red con nombre, dirección de red, prefijo y descripción. | Una red válida queda guardada y aparece en el listado. |
| RF-06 | El sistema debe rechazar una red con nombre repetido, dirección o prefijo inválidos, o cuyo rango se solape con otra red registrada. | Se muestra un error específico y no se guarda. |
| RF-07 | El sistema debe permitir al Administrador registrar, modificar y consultar grupos de equipos (oficinas o áreas), con nombre único. | El grupo se guarda; un nombre repetido es rechazado. |
| RF-08 | El sistema debe impedir eliminar una red o un grupo que tenga equipos asignados. | El intento de eliminación se rechaza e indica cuántos equipos lo usan. |

## P3. Registrar puertos y conexiones

| Elemento | Detalle |
|---|---|
| **Rol responsable** | Administrador (registra y modifica). Técnico y Responsable consultan. |
| **Objetivo** | Documentar qué equipos están conectados entre sí y por qué puertos. |
| **Datos de entrada** | Puerto: equipo, nombre/número, tipo de interfaz, estado. Conexión: puerto de origen, puerto de destino, tipo de medio (cobre, fibra, inalámbrico), estado. |
| **Operaciones** | Registrar puertos, registrar/modificar/desactivar conexiones, consultar conexiones de un equipo. |
| **Reglas de negocio** | (a) Un puerto pertenece a un solo equipo y su nombre es único dentro de ese equipo. (b) Un puerto solo puede tener una conexión activa. (c) No se puede conectar un equipo consigo mismo. (d) No se puede conectar equipos dados de baja. (e) Las conexiones no se eliminan: se desactivan para conservar el historial. |
| **Resultado esperado** | Mapa de conexiones consultable por equipo. |

| ID | Requisito funcional | Criterio de verificación |
|---|---|---|
| RF-09 | El sistema debe permitir al Administrador registrar los puertos de un equipo, con nombre único dentro del equipo. | El puerto queda asociado al equipo; un nombre repetido en el mismo equipo es rechazado. |
| RF-10 | El sistema debe permitir al Administrador registrar una conexión entre un puerto de un equipo y un puerto de otro equipo, indicando el tipo de medio. | La conexión aparece en las conexiones de ambos equipos. |
| RF-11 | El sistema debe rechazar una conexión si algún puerto ya tiene una conexión activa, si ambos puertos son del mismo equipo, o si algún equipo está dado de baja. | Cada caso es rechazado con un mensaje específico. |
| RF-12 | El sistema debe permitir desactivar una conexión conservando su registro y consultar las conexiones activas e históricas de un equipo. | La conexión pasa a "Inactiva", libera sus puertos y sigue visible en el historial. |

## P4. Configurar revisiones

| Elemento | Detalle |
|---|---|
| **Rol responsable** | Administrador. |
| **Objetivo** | Definir qué equipos se revisan y cada cuánto tiempo. |
| **Datos de entrada** | Equipo, frecuencia de revisión (en minutos), método de revisión (ping **[SUPUESTO]**), estado de la configuración (activa/inactiva), cantidad de fallos consecutivos para generar un aviso. |
| **Operaciones** | Crear, modificar, activar/desactivar y consultar configuraciones de revisión. |
| **Reglas de negocio** | (a) Cada equipo tiene como máximo una configuración de revisión. (b) La frecuencia debe estar entre 1 y 1440 minutos. (c) Solo se pueden configurar equipos con estado Activo. (d) Un equipo que pasa a "Dado de baja" o "En mantenimiento" deja de revisarse. (e) La cantidad de fallos consecutivos para avisar es 3 por defecto y debe estar entre 1 y 10 **[SUPUESTO]**. |
| **Resultado esperado** | Equipos con revisión programada y parámetros claros de aviso. |

| ID | Requisito funcional | Criterio de verificación |
|---|---|---|
| RF-13 | El sistema debe permitir al Administrador crear una configuración de revisión para un equipo Activo, indicando frecuencia y cantidad de fallos consecutivos para avisar. | La configuración se guarda y el equipo aparece como "con revisión". |
| RF-14 | El sistema debe rechazar una configuración con frecuencia fuera de 1–1440 minutos, un segundo registro para el mismo equipo, o un equipo no Activo. | Cada caso es rechazado con un mensaje específico. |
| RF-15 | El sistema debe permitir activar, desactivar y modificar configuraciones, y suspender automáticamente la revisión de un equipo que pase a "En mantenimiento" o "Dado de baja". | Tras cambiar el estado del equipo, no se generan nuevos resultados para él. |

## P5. Guardar resultados

| Elemento | Detalle |
|---|---|
| **Rol responsable** | Sistema (revisión automática) y Técnico (revisión manual). Todos los roles consultan. |
| **Objetivo** | Conservar el historial de si los equipos respondieron y cómo. |
| **Datos de entrada** | Equipo, fecha y hora, respondió (sí/no), tiempo de respuesta en ms (si respondió), origen (automático/manual), observación (en revisión manual). |
| **Operaciones** | Guardar resultado, registrar revisión manual, consultar y filtrar resultados. |
| **Reglas de negocio** | (a) Todo resultado tiene equipo, fecha/hora y valor "respondió" obligatorios. (b) Los resultados **no se modifican ni se eliminan** una vez guardados. (c) Los resultados se conservan 12 meses **[SUPUESTO]**. (d) Un resultado "no respondió" **no** declara el equipo como malogrado; solo es un dato para el aviso y la revisión técnica. |
| **Resultado esperado** | Historial confiable de revisiones por equipo. |

| ID | Requisito funcional | Criterio de verificación |
|---|---|---|
| RF-16 | El sistema debe ejecutar la revisión de cada equipo con configuración activa según su frecuencia y guardar el resultado (respondió o no, tiempo de respuesta, fecha y hora). | Tras el plazo configurado, existe un nuevo resultado para el equipo. |
| RF-17 | El sistema debe permitir al Técnico registrar una revisión manual de un equipo con resultado y observación. | La revisión queda guardada con origen "manual" y el usuario que la registró. |
| RF-18 | El sistema debe impedir modificar o eliminar resultados guardados y debe permitir consultarlos filtrando por equipo, rango de fechas y resultado. | No existe opción de editar/eliminar; los filtros devuelven solo los resultados que coinciden. |

## P6. Registrar avisos

| Elemento | Detalle |
|---|---|
| **Rol responsable** | Sistema (genera) y Administrador (gestiona su estado). El Técnico los consulta. |
| **Objetivo** | Alertar de posibles problemas sin declarar una falla confirmada. |
| **Datos de entrada** | Equipo, fecha/hora, motivo (por ejemplo, "3 revisiones consecutivas sin respuesta"), estado (Nuevo, Reconocido, Convertido en problema, Descartado), comentario. |
| **Operaciones** | Generar aviso, reconocer, descartar, convertir en problema, consultar. |
| **Reglas de negocio** | (a) Se genera un aviso cuando un equipo acumula el número configurado de fallos consecutivos. (b) No se genera un aviso nuevo mientras exista uno abierto (Nuevo o Reconocido) para el mismo equipo. (c) El texto del aviso debe indicar que se requiere revisión técnica. (d) Para descartar un aviso se debe ingresar un comentario. (e) Al convertir un aviso en problema se enlazan ambos registros. |
| **Resultado esperado** | Lista de avisos pendientes de atención. |

| ID | Requisito funcional | Criterio de verificación |
|---|---|---|
| RF-19 | El sistema debe generar automáticamente un aviso cuando un equipo alcance la cantidad configurada de revisiones consecutivas sin respuesta. | Con 3 fallos seguidos (valor por defecto) aparece un aviso "Nuevo". |
| RF-20 | El sistema no debe generar un nuevo aviso para un equipo que ya tiene un aviso abierto. | Más fallos con aviso abierto no crean avisos duplicados. |
| RF-21 | El sistema debe permitir al Administrador reconocer un aviso, descartarlo (con comentario obligatorio) o convertirlo en un problema. | El aviso cambia de estado; descartar sin comentario es rechazado. |
| RF-22 | El sistema debe mostrar los avisos filtrables por estado y equipo, y su texto debe indicar que se requiere revisión técnica. | El listado filtra correctamente y el texto incluye la indicación de revisión técnica. |

## P7. Registrar problemas y reparaciones

| Elemento | Detalle |
|---|---|
| **Rol responsable** | Administrador (registra, asigna, cierra, reabre). Técnico (atiende y registra reparaciones). Responsable consulta. |
| **Objetivo** | Dar seguimiento a cada falla desde que se detecta hasta que se soluciona. |
| **Datos de entrada** | Problema: equipo, descripción, prioridad (Baja, Media, Alta, Crítica), origen (manual o aviso), técnico asignado. Reparación: problema, fecha y hora de inicio y fin, acciones realizadas, resultado (solucionado o no). |
| **Operaciones** | Registrar problema, asignar técnico, cambiar estado, registrar reparación, cerrar, reabrir, consultar. |
| **Reglas de negocio** | (a) Estados: Abierto → Asignado → En reparación → Resuelto → Cerrado. (b) Solo se puede asignar a un usuario con rol Técnico y cuenta activa. (c) Para pasar a Resuelto se requiere al menos una reparación con acciones realizadas. (d) La fecha de fin no puede ser anterior a la de inicio. (e) Un problema Cerrado no se modifica; solo el Administrador puede reabrirlo, indicando motivo. (f) Un Técnico solo registra reparaciones en problemas que le fueron asignados. |
| **Resultado esperado** | Seguimiento completo de problemas pendientes y reparaciones realizadas por equipo. |

| ID | Requisito funcional | Criterio de verificación |
|---|---|---|
| RF-23 | El sistema debe permitir registrar un problema indicando equipo, descripción y prioridad, ya sea de forma manual o a partir de un aviso. | El problema queda en estado "Abierto"; si viene de un aviso, queda enlazado a él. |
| RF-24 | El sistema debe permitir al Administrador asignar un problema a un técnico activo y debe rechazar la asignación a usuarios que no sean Técnicos o estén inactivos. | El problema pasa a "Asignado" con el técnico indicado; los otros casos son rechazados. |
| RF-25 | El sistema debe permitir al Técnico asignado registrar una reparación con fecha/hora de inicio y fin, y acciones realizadas. | La reparación queda vinculada al problema y el estado pasa a "En reparación". |
| RF-26 | El sistema debe rechazar una reparación con fecha de fin anterior al inicio, sin acciones realizadas, o registrada por un técnico a quien no se le asignó el problema. | Cada caso es rechazado con un mensaje específico. |
| RF-27 | El sistema debe permitir marcar un problema como Resuelto solo si tiene al menos una reparación registrada. | Sin reparación, el cambio es rechazado; con reparación, pasa a "Resuelto". |
| RF-28 | El sistema debe permitir al Administrador cerrar un problema Resuelto y reabrir uno Cerrado indicando un motivo obligatorio. | Cerrar pasa a "Cerrado" y bloquea ediciones; reabrir sin motivo es rechazado. |
| RF-29 | El sistema debe mostrar la lista de problemas filtrable por estado, prioridad, equipo y técnico, y el historial de reparaciones de un equipo. | Los filtros devuelven los problemas correspondientes y el historial muestra todas las reparaciones del equipo. |

## P8. Crear reportes

| Elemento | Detalle |
|---|---|
| **Rol responsable** | Responsable de tecnología (principal). Administrador y Técnico también pueden consultar. |
| **Objetivo** | Consolidar la información para administrar y planificar el mantenimiento. |
| **Datos de entrada** | Tipo de reporte y filtros (rango de fechas, grupo, red, tipo de equipo, estado, prioridad). |
| **Operaciones** | Generar, visualizar y exportar reportes. |
| **Reglas de negocio** | (a) Los reportes son de solo lectura. (b) El rango de fechas debe ser válido (fin ≥ inicio). (c) Un reporte sin datos muestra el mensaje "sin resultados" y no un error. (d) La exportación es en formato CSV **[SUPUESTO]**. (e) Los reportes respetan los permisos del rol. |
| **Resultado esperado** | Información consolidada que respalda decisiones de mantenimiento. |

| ID | Requisito funcional | Criterio de verificación |
|---|---|---|
| RF-30 | El sistema debe generar un reporte de inventario de equipos filtrable por tipo, red, grupo y estado. | El reporte lista exactamente los equipos que cumplen el filtro. |
| RF-31 | El sistema debe generar un reporte de problemas pendientes (no cerrados), filtrable por prioridad, equipo y técnico. | Solo aparecen problemas en estados distintos de Cerrado. |
| RF-32 | El sistema debe generar un reporte de reparaciones realizadas en un rango de fechas, con equipo, técnico y acciones realizadas. | Solo aparecen reparaciones dentro del rango; un rango inválido es rechazado. |
| RF-33 | El sistema debe permitir exportar cualquier reporte a CSV y mostrar "sin resultados" cuando los filtros no devuelvan datos. | El archivo CSV contiene los mismos datos que la pantalla; sin datos se muestra el mensaje. |

---

## Trazabilidad con la problemática (Etapa 1)

| Dificultad identificada | Requisitos que la atienden |
|---|---|
| Información dispersa y desactualizada | RF-01 a RF-12 |
| Demora en detectar y solucionar fallas | RF-13 a RF-22 |
| Falta de seguimiento de problemas pendientes | RF-23 a RF-29, RF-31 |
| Dificultad para conocer el estado de los equipos | RF-03, RF-16 a RF-18, RF-30 |
| Poca organización de registros de mantenimiento y reparación | RF-25 a RF-29, RF-32 |

**Total: 33 requisitos funcionales** que cubren los 8 procesos.
