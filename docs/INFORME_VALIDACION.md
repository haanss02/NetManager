# Informe de auditoría y validación — NetManager

Fecha: 29 de noviembre de 2026
Versión revisada: corrección funcional y acabado visual para la entrega final (29-11-2026).

## Cambios aplicados durante esta revisión

- Se añadió `GET /api/problemas/:id`, que devuelve el problema, equipo/IP, técnico asignado, usuario que lo registró y datos de cierre/reapertura.
- El botón **Ver** usa ese endpoint y muestra un diálogo con los detalles.
- Las consultas de problemas, reparaciones y reportes muestran `usuario.nombre_completo` en vez de `nombre_usuario` como etiqueta del técnico.
- Se validan los identificadores positivos del problema y del técnico en el endpoint de detalle/asignación para responder con HTTP 400 en lugar de dejar que PostgreSQL genere un error de conversión.
- Se corrigió el manejador de conflictos de unicidad PostgreSQL (`23505`): antes atribuía cualquier duplicado a un equipo; ahora identifica los campos conocidos o devuelve un mensaje genérico adecuado.
- Se corrigió la documentación que describía un scheduler de ping en el backend. El monitoreo periódico de la versión actual lo hace el agente Python local; el sondeo manual hace ping desde el host del backend.

## Comprobaciones ejecutadas en esta revisión

| Comprobación | Resultado | Alcance |
|---|---|---|
| `node --check` en los archivos JavaScript del backend | Correcto | Sintaxis solamente |
| `node --test` | 12 aprobadas, 0 fallidas | Validaciones y pruebas unitarias del manejador de errores |
| `node --check` en frontend y backend | Correcto | Sintaxis JavaScript; no valida comportamiento del navegador |
| Validación de archivos JSON | Correcto | Formato sintáctico de configuración y datos de muestra |
| Compilación sintáctica de Python del agente | Correcto | No valida conectividad ni ejecución real de ping |
| Comparación de columnas de la consulta de detalle con `database/schema.sql` | Compatible | Revisión estática; no ejecutó SQL contra PostgreSQL |
| Configuración/secretos del ZIP | `.env` no incluido; archivos de secretos del agente ignorados por Git | Evita empaquetar secretos locales |

## Fallas identificadas y corregidas

1. **Nombre de técnico incorrecto:** la lista y reportes consultaban `nombre_usuario`; ahora usan el campo `nombre_completo` que existe en el esquema.
2. **Botón Ver sin acción:** se añadió la ruta de detalle y su apertura desde el botón.
3. **Errores de ID inválido:** detalle y asignación ahora validan IDs antes de consultar la base de datos.
4. **Mensaje de duplicado engañoso:** el error de unicidad ya no afirma siempre que el duplicado pertenece a un equipo.
5. **Instrucciones de monitoreo contradictorias:** README y README del backend ahora distinguen el agente periódico local del sondeo manual ejecutado desde el servidor.

## Limitaciones que NO deben confundirse con pruebas aprobadas

- No se ejecutó PostgreSQL en este entorno de auditoría. Por tanto, no se certificó en una instancia real la consulta `GET /api/problemas/:id`, los permisos por rol ni el flujo completo de asignación/reparación. Las columnas usadas sí coinciden con `database/schema.sql`.
- No se pudo completar una prueba de navegador automatizada en este entorno. La interfaz debe probarse en el navegador local del usuario.
- El endpoint `/api/health` que el usuario ejecutó en su equipo confirmó que el backend de esa instalación puede conectarse a su PostgreSQL; eso no sustituye la prueba de las nuevas consultas SQL.
- No se probó ICMP real contra las VLAN de Tecsup ni la conectividad HTTPS del agente contra AWS.
- No se hizo un despliegue AWS, prueba de carga ni prueba de seguridad integral.
- El frontend usa vistas genéricas para algunos módulos. Redes/grupos, puertos/conexiones, avisos, auditoría y reportes no deben considerarse una consola administrativa integral sin completar las pruebas específicas de cada flujo.
- Las pruebas unitarias cubren validaciones y manejador de errores; no son pruebas end-to-end de toda la aplicación.

## Veredicto

Los cambios solicitados para **Ver** y para mostrar el nombre completo del técnico están implementados y tienen comprobaciones estáticas/unitarias. No sería correcto afirmar que toda la aplicación está 100 % probada o libre de errores: la validación final requiere ejecutar los endpoints contra la base PostgreSQL real del usuario y realizar una prueba visual/funcional en su navegador y red.

## Segunda revisión: presentación para la entrega final

Se aplicó una revisión de presentación de la interfaz completa sin cambiar el modelo de datos ni las rutas de API:

- Se unificó el diseño visual con una paleta azul marino y celeste, fondos suaves, paneles, tarjetas, bordes, botones, tipografía y espacios consistentes.
- Se mejoró la adaptación para pantallas pequeñas: navegación horizontal, formularios en una columna y tablas con desplazamiento horizontal.
- Se retiraron referencias internas de requisitos de laboratorio de los textos visibles y se eliminó el usuario precargado del formulario de inicio de sesión.
- Se tradujeron las etiquetas de columnas y los estados internos para que no aparezcan nombres de campos como `fecha_hora`, `tecnico_nombre` o `en_mantenimiento` en pantalla.
- Se corrigió el encabezado del inventario: la tabla ahora declara por separado las columnas Dirección IP y Dirección MAC, alineadas con sus datos.
- Se mejoraron las fichas de detalle de equipos y problemas, con campos presentados en una ventana consistente.
- Se pasó el panel general a tarjetas de indicadores y una tabla de últimas pruebas de conectividad.
- Se reemplazaron entradas libres para prioridad, medio de conexión y tipo de interfaz por listas de opciones en español.
- Las intervenciones técnicas ahora usan campos de fecha y hora local, con validación para impedir que la finalización sea anterior al inicio.
- Se completaron las acciones visibles de avisos: reconocer, convertir en problema y descartar con justificación.
- Se mejoraron los mensajes de validación y los encabezados/valores de los archivos CSV para que utilicen etiquetas legibles.
- Se corrigió el cálculo de los indicadores de inventario: ahora utiliza los totales del panel general en lugar de contar solo los primeros 100 registros.

### Verificaciones ejecutadas tras los cambios visuales

| Comprobación | Resultado | Alcance |
|---|---|---|
| `npm test` | 12 aprobadas, 0 fallidas | Suite unitaria existente del backend |
| `node --check` en los archivos JavaScript | Correcto | Sintaxis del frontend y backend |
| Compilación sintáctica del agente Python | Correcto | Sintaxis; no prueba conectividad ICMP |
| Parseo del HTML | Correcto | Estructura del documento |
| Parseo del CSS | Correcto | Sin errores de sintaxis CSS |
| Referencias a elementos HTML desde JavaScript | Correcto | Todos los IDs estáticos existen; controles dinámicos se crean desde el código |
| Archivos JSON | Correcto | Configuración y datos de muestra |
| Prueba visual automatizada del navegador | No ejecutada | El navegador de este entorno bloqueó las páginas locales con `ERR_BLOCKED_BY_ADMINISTRATOR` |

### Alcance pendiente

La presentación se ha revisado mediante análisis de código y validaciones estáticas. Todavía es necesario abrir esta versión en el equipo local del usuario para validar la apariencia en su navegador y probar las operaciones reales contra su PostgreSQL. La suite unitaria no cubre toda la interfaz ni sustituye pruebas integrales de cada módulo. El monitoreo en VLAN de Tecsup y el despliegue AWS permanecen fuera de esta validación visual.
