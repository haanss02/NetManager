# Análisis del Proyecto

**Proyecto:** NetManager – Sistema para administrar y revisar el estado de una red
**Carrera:** Administración de Redes y Comunicaciones · Tecsup · Programación con Inteligencia Artificial
**Etapa:** 2 – Requisitos (Laboratorio N.º 11) — *Actualizado y confirmado en Etapa 4 (Lab N.º 13)*

---

## 1. Descripción de la problemática

Administrar y supervisar los equipos de una red informática es difícil porque la información está desorganizada o desactualizada (en archivos distintos, a veces sin actualizar). Esto retrasa la identificación de fallas y hace que se pierda el seguimiento de los problemas pendientes.

Dificultades identificadas:
1. Información dispersa y desactualizada.
2. Demora en detectar y solucionar fallas.
3. Falta de seguimiento de los problemas pendientes.
4. Dificultad para conocer el estado de los equipos.
5. Poca organización de los registros de mantenimiento y reparación.

## 2. Objetivo de la solución

Desarrollar **NetManager**, una aplicación web que:
- Centralice la información de los equipos de red (routers, switches, servidores y puntos de acceso Wi-Fi).
- Registre direcciones de red, áreas/grupos y conexiones entre equipos.
- Permita verificar si los equipos responden y genere avisos ante posibles problemas.
- Controle fallas y reparaciones.
- Genere reportes para la administración y el mantenimiento.

**Alcance de la primera versión:** guardar información, permitir revisiones manuales y programadas, y llevar el control de problemas y reparaciones.
**Principio clave:** que un equipo no responda no significa necesariamente que esté malogrado; un técnico debe revisar el caso.

## 3. Actores involucrados

| Actor | Responsabilidades principales en NetManager |
|---|---|
| **Administrador** | Registrar y mantener equipos, redes, grupos, puertos y conexiones; configurar revisiones; gestionar avisos; asignar, cerrar y reabrir problemas; gestionar usuarios y consultar auditoría. |
| **Técnico** | Consultar datos de equipos y conexiones; registrar revisiones manuales; registrar problemas; atender los problemas asignados registrando reparaciones. |
| **Responsable** | Responsable de tecnología: consultar equipos, conexiones, resultados, avisos, problemas y reparaciones; generar y exportar reportes (rol de solo lectura). |
| **Trabajadores de la empresa** | Beneficiarios indirectos de una atención más rápida (no tienen cuenta de usuario en la v1). |
| **Sistema (revisión automática)** | Proceso automático que ejecuta revisiones configuradas y genera avisos al alcanzarse el umbral de fallos consecutivos. |

## 4. Procesos identificados

| N.º | Proceso | Responsable principal | Naturaleza |
|---|---|---|---|
| P1 | Registrar equipos | Administrador | Transaccional (alta, modificación, baja lógica, consulta) |
| P2 | Registrar redes y grupos | Administrador | Transaccional (alta, modificación, eliminación controlada, consulta) |
| P3 | Registrar puertos y conexiones | Administrador | Transaccional (alta de puertos, alta y desactivación de conexiones, consulta) |
| P4 | Configurar revisiones | Administrador | Transaccional (crear, modificar, activar/desactivar configuraciones) |
| P5 | Guardar resultados | Sistema / Técnico | Transaccional (registro automático y registro manual de revisión, consulta) |
| P6 | Registrar avisos | Sistema / Administrador | Transaccional (generación automática, reconocer, descartar, convertir en problema) |
| P7 | Registrar problemas y reparaciones | Administrador / Técnico | Transaccional (registrar, asignar, reparar, resolver, cerrar, reabrir) |
| P8 | Crear reportes | Responsable / Admin / Técnico | Consulta y exportación CSV |

## 5. Alcance funcional confirmado

- **Seguridad y auditoría:** Se incluyen los módulos de gestión de usuarios/roles (solo Administrador) y registro de eventos/auditoría inmutable.
- **Ciclo de vida de equipos:** Estados `activo`, `inactivo`, `en_mantenimiento` y `dado_de_baja` (baja lógica sin borrado físico cuando existe historial).
- **Ciclo de vida de problemas:** Estados `abierto` → `asignado` → `en_reparacion` → `resuelto` → `cerrado` (con reapertura controlada por el Administrador).
- **Fuera de alcance en v1:** Mantenimiento preventivo programado y soporte para direcciones IPv6.

## 6. Decisiones acordadas (confirmadas por el equipo)

| N.º | Aspecto definido | Decisión final confirmada | Fecha |
|---|---|---|---|
| 1 | Obtención de resultados de revisión | **Ambas:** el técnico registra revisiones manuales y el sistema ejecuta verificaciones automáticas (ping) según configuración. | Nov 2026 |
| 2 | Roles del sistema | **Tres roles:** `administrador`, `tecnico` y `responsable`. | Nov 2026 |
| 3 | Gestión de usuarios | Exclusiva del rol **Administrador**. | Nov 2026 |
| 4 | Reporte de fallas por trabajadores | **No** en la v1; solo Administrador y Técnico registran problemas. | Nov 2026 |
| 5 | Fallos consecutivos para aviso | **3 fallos consecutivos** por defecto (configurable entre 1 y 10 por equipo). | Nov 2026 |
| 6 | Tipos de equipo permitidos | `router`, `switch`, `servidor`, `punto_acceso_wifi`. | Nov 2026 |
| 7 | Protocolo de direccionamiento IP | **Solo IPv4** en la v1. | Nov 2026 |
| 8 | Pertenencia a red y grupo | Cada equipo pertenece a **una sola red y un solo grupo**. | Nov 2026 |
| 9 | Exportación de reportes | Visualización en pantalla y **exportación en formato CSV**. | Nov 2026 |
| 10 | Retención de historial y auditoría | Resultados de revisión y eventos de auditoría se conservan **12 meses** sin edición ni borrado. | Nov 2026 |
| 11 | Mantenimiento preventivo | **Fuera del alcance** de la v1. | Nov 2026 |
| 12 | Volumen de referencia | Hasta **500 equipos**, **100 000 resultados** de revisión y **20 usuarios**. | Nov 2026 |
