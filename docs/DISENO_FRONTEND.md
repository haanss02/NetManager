# Diseño del Frontend – NetManager

> Base: `ANALISIS_PROYECTO.md`, `REQUISITOS_FUNCIONALES.md` (RF-01 a RF-33) y `REQUISITOS_NO_FUNCIONALES.md` (RNF-01 a RNF-30).

## 1. Identidad visual
Interfaz sobria de panel técnico: barra lateral azul petróleo, fondo claro, tarjetas blancas y estados con ícono + texto (cumpliendo RNF-03: no depender solo del color). Nombre y logo: «NetManager» con un ícono SVG de nodos.

## 2. Paleta (contraste verificado ≥ 4.5:1 en texto principal)

| Uso | Color |
|---|---|
| Primario | `#0B4F6C` |
| Secundario / acento | `#0EA5B7` |
| Fondo / tarjeta | `#F4F7FA` / `#FFFFFF` |
| Texto / texto secundario | `#0F172A` / `#475569` |
| Éxito / Advertencia / Error | `#15803D` / `#B45309` / `#B91C1C` |

## 3. Tipografía
Pila del sistema (`system-ui, "Segoe UI", Roboto, sans-serif`) para carga instantánea sin dependencias externas. Tamaños: base `15px`, títulos `22px`, subtítulos `16px`.

## 4. Componentes reutilizables
- Botones (primario, secundario, peligro) con estados deshabilitado y cargando.
- Tarjetas de métricas en el Dashboard (equipos activos, avisos nuevos, problemas abiertos, problemas en reparación).
- Tablas con filtros, búsqueda y badges de estado (texto + color).
- Formularios con etiquetas claras, indicación de campos obligatorios (máximo 10 en registro de equipos, RNF-02), validación en cliente y mensajes de error/éxito estructurados (RNF-01).
- Barra de navegación lateral adaptada dinámicamente según el rol del usuario autenticado (`administrador`, `tecnico`, `responsable`).

## 5. Pantallas del sistema
1. **Inicio de sesión:** Autenticación de usuario activo (simulada por selección de perfil de prueba en Lab 13).
2. **Dashboard:** Resumen general del estado de la red, avisos abiertos recientes y accesos rápidos.
3. **P1 – Equipos:** Inventario, registro, edición, filtros y baja lógica de equipos.
4. **P2 – Redes y grupos:** Gestión de subredes IPv4 y grupos/áreas organizacionales.
5. **P3 – Puertos y conexiones:** Registro de puertos por equipo y enlace/desactivación de conexiones entre puertos.
6. **P4 – Configuración de revisiones:** Programación de frecuencia (minutos) y umbral de fallos consecutivos por equipo activo.
7. **P5 – Resultados de revisión:** Historial inmutable con filtros y formulario de registro de revisión manual (Administrador y Técnico).
8. **P6 – Avisos:** Bandeja de alertas generadas con acciones de reconocer, descartar (con comentario) o convertir en problema.
9. **P7 – Problemas y reparaciones:** Gestión del ciclo de vida de problemas (registrar, asignar técnico, resolver, cerrar, reabrir) y registro de reparaciones.
10. **P8 – Reportes:** Generación de los 3 reportes (inventario, problemas pendientes, reparaciones por fecha) con exportación a CSV.
11. **Administración – Usuarios y Auditoría:** Gestión de usuarios/roles y consulta de eventos del sistema (exclusivo para Administrador).

## 6. Recursos y optimización
- SVG en línea, cero frameworks pesados, HTML5 semántico (`header`, `nav`, `main`, `section`, `table`), CSS moderno con `grid` y `flexbox` sin scroll horizontal a `1280×720` (RNF-12).
- Arquitectura modular en JavaScript (RNF-13): archivo central de configuración (`config.js`), capa de servicios por recurso (`services/*.js`) y scripts de vista separados.

## 7. Alcance en Laboratorio 13
Prototipo navegable completo con los **8 procesos transaccionales** y módulos de seguridad conectados a la API simulada en **JSON Server** (`http://localhost:3000`), siguiendo estrictamente `API_CONTRATO.md`.
