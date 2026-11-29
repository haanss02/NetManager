# Requisitos No Funcionales – NetManager

**Proyecto:** NetManager – Sistema para administrar y revisar el estado de una red
**Etapa 2 – Laboratorio N.º 11**

> Los valores marcados con **[SUPUESTO]** son provisionales (ver `ANALISIS_PROYECTO.md`, sección 6) y deben ser confirmados por el grupo.
> Todos los requisitos están redactados de forma que se puedan comprobar con una prueba concreta.

## Condiciones de prueba de referencia

- **Volumen:** hasta 500 equipos, 100 000 resultados de revisión y 20 usuarios registrados **[SUPUESTO]**.
- **Navegadores de prueba:** últimas dos versiones estables de Google Chrome, Microsoft Edge y Mozilla Firefox **[SUPUESTO]**.
- **Entorno:** un servidor de pruebas con red local y conexión estable.

## Resumen por categoría

| Categoría | Requisitos |
|---|---|
| Usabilidad | RNF-01 a RNF-03 |
| Rendimiento | RNF-04 a RNF-06 |
| Integridad | RNF-07 a RNF-10 |
| Compatibilidad | RNF-11 a RNF-12 |
| Mantenibilidad | RNF-13 a RNF-14 |
| Seguridad – Autenticación | RNF-15 a RNF-20 |
| Seguridad – Autorización | RNF-21 a RNF-23 |
| Seguridad – Registro de eventos | RNF-24 a RNF-27 |
| Seguridad – Protección de datos y comunicaciones | RNF-28 a RNF-30 |

---

## 1. Usabilidad

| ID | Requisito no funcional | Criterio de verificación |
|---|---|---|
| RNF-01 | El sistema debe mostrar mensajes de error de validación que indiquen el campo con error y la forma de corregirlo, sin mostrar códigos técnicos ni trazas internas. | Al enviar cada formulario con datos inválidos, el mensaje nombra el campo y la corrección esperada. |
| RNF-02 | El sistema debe permitir completar el registro de un equipo en un máximo de 10 campos obligatorios en una sola pantalla, con los campos obligatorios señalados visualmente. | Se cuentan los campos obligatorios (máximo 10) y se confirma la señalización en la pantalla de registro. |
| RNF-03 | El sistema debe mostrar el estado de cada equipo y la prioridad de cada problema con texto y color, de modo que no dependan solo del color. | Se revisa que cada estado muestre su nombre además del color. |

## 2. Rendimiento

| ID | Requisito no funcional | Criterio de verificación |
|---|---|---|
| RNF-04 | El 95 % de las operaciones comunes (registrar, modificar, consultar con filtros, iniciar sesión) deben responder en un máximo de 3 segundos con el volumen de referencia. | Se miden 100 ejecuciones por operación y al menos 95 tardan ≤ 3 s. |
| RNF-05 | Los reportes deben generarse en un máximo de 10 segundos con el volumen de referencia. | Se mide la generación de cada reporte RF-30 a RF-32 con datos de referencia. |
| RNF-06 | La revisión automática de un equipo no debe retrasar más de 1 minuto respecto a la frecuencia configurada cuando hay 500 equipos con revisión activa. | Con 500 configuraciones activas, se compara hora programada y hora de resultado. |

## 3. Integridad

| ID | Requisito no funcional | Criterio de verificación |
|---|---|---|
| RNF-07 | El sistema no debe guardar ningún registro con datos obligatorios incompletos. | Enviar cada formulario omitiendo un campo obligatorio: no se guarda nada. |
| RNF-08 | El sistema debe garantizar la unicidad de nombre y dirección IP de los equipos aunque dos usuarios intenten registrar el mismo dato al mismo tiempo. | Dos registros simultáneos con la misma IP: solo uno se guarda. |
| RNF-09 | Cada operación que afecte a más de un registro (por ejemplo, convertir un aviso en problema) debe completarse completa o no realizarse en absoluto. | Se simula un fallo durante la operación y no quedan registros a medias. |
| RNF-10 | Los resultados de revisión y los registros de eventos no deben poder modificarse ni eliminarse desde la aplicación por ningún rol. | Ningún rol tiene acción de editar o eliminar; una llamada directa a esas operaciones es rechazada. |

## 4. Compatibilidad

| ID | Requisito no funcional | Criterio de verificación |
|---|---|---|
| RNF-11 | La aplicación debe funcionar correctamente en las versiones de navegador de referencia. | Se ejecutan las pruebas de los 8 procesos en cada navegador sin errores. |
| RNF-12 | La interfaz debe ser utilizable en pantallas de 1280×720 píxeles o mayores sin desplazamiento horizontal. | Se verifica cada pantalla principal a 1280×720. |

## 5. Mantenibilidad

| ID | Requisito no funcional | Criterio de verificación |
|---|---|---|
| RNF-13 | El código debe estar organizado en módulos con responsabilidades diferenciadas, al menos uno por cada uno de los 8 procesos. | Revisión del repositorio: existe un módulo por proceso y no hay un único archivo con todo el código. |
| RNF-14 | Los parámetros configurables (por ejemplo, fallos consecutivos para avisar o tiempo de sesión) deben estar fuera del código fuente, en un archivo o tabla de configuración. | Cambiar un parámetro modifica el comportamiento sin editar el código. |

## 6. Seguridad – Autenticación

| ID | Requisito no funcional | Criterio de verificación |
|---|---|---|
| RNF-15 | El sistema debe permitir iniciar sesión únicamente con credenciales válidas de un usuario activo. | Credenciales inválidas o de usuario inactivo: acceso rechazado. |
| RNF-16 | Las contraseñas deben almacenarse como hash seguro con sal (por ejemplo, bcrypt o Argon2) y nunca en texto plano. | La revisión de la base de datos no muestra contraseñas legibles. |
| RNF-17 | El sistema debe exigir contraseñas de al menos 10 caracteres que combinen letras y números **[SUPUESTO]**. | Una contraseña que no cumple es rechazada al crear o cambiar. |
| RNF-18 | El sistema debe bloquear temporalmente la cuenta durante 15 minutos tras 5 intentos fallidos consecutivos **[SUPUESTO]**. | Tras 5 fallos, un intento con la contraseña correcta es rechazado durante 15 minutos. |
| RNF-19 | El mensaje de error de inicio de sesión no debe indicar si el usuario existe o si falló la contraseña. | Ambos casos muestran el mismo mensaje. |
| RNF-20 | Las sesiones deben cerrarse automáticamente tras 30 minutos de inactividad y debe existir la opción de cerrar sesión que invalide la sesión en el servidor. | Tras 30 min sin actividad se solicita iniciar sesión; tras cerrar sesión, reutilizar la sesión anterior es rechazado. |

## 7. Seguridad – Autorización

**Roles definidos:** Administrador, Técnico de soporte y Responsable de tecnología.

| ID | Requisito no funcional | Criterio de verificación |
|---|---|---|
| RNF-21 | El sistema debe permitir cada operación solo a los roles indicados en la matriz de permisos. | Se prueba cada operación con cada rol y el resultado coincide con la matriz. |
| RNF-22 | La autorización debe comprobarse en el servidor en cada solicitud, no solo ocultando botones o menús. | Una solicitud directa a una operación no permitida (sin pasar por la interfaz) responde con acceso denegado. |
| RNF-23 | Un Técnico solo podrá registrar reparaciones y cambiar el estado de los problemas que le fueron asignados. | Un Técnico intenta modificar un problema de otro técnico: es rechazado. |

### Matriz de autorización

| Operación | Administrador | Técnico | Responsable |
|---|:---:|:---:|:---:|
| Iniciar sesión y cambiar su propia contraseña | Sí | Sí | Sí |
| Gestionar usuarios y roles | Sí | No | No |
| Registrar / modificar / dar de baja equipos | Sí | No | No |
| Consultar equipos y conexiones | Sí | Sí | Sí |
| Registrar redes y grupos | Sí | No | No |
| Registrar puertos y conexiones | Sí | No | No |
| Configurar revisiones | Sí | No | No |
| Registrar revisión manual | Sí | Sí | No |
| Consultar resultados de revisión | Sí | Sí | Sí |
| Gestionar avisos (reconocer, descartar, convertir) | Sí | No | No |
| Consultar avisos | Sí | Sí | Sí |
| Registrar problemas | Sí | Sí | No |
| Asignar problemas a técnicos | Sí | No | No |
| Registrar reparaciones | Sí | Solo en problemas asignados | No |
| Cerrar / reabrir problemas | Sí | No | No |
| Consultar problemas y reparaciones | Sí | Sí | Sí |
| Generar y exportar reportes | Sí | Sí | Sí |
| Consultar registro de eventos (auditoría) | Sí | No | No |

## 8. Seguridad – Registro de eventos

| ID | Requisito no funcional | Criterio de verificación |
|---|---|---|
| RNF-24 | El sistema debe registrar, para cada acción relevante (inicio de sesión exitoso y fallido, cierre de sesión, altas, modificaciones, bajas, cambios de estado, asignaciones, cambios de usuarios y roles, exportación de reportes), la fecha y hora, el usuario, la operación, el resultado y el identificador del registro afectado. | Se ejecuta cada acción y aparece una entrada con los cinco datos. |
| RNF-25 | El registro de eventos no debe contener contraseñas, hash de contraseñas ni identificadores de sesión. | Búsqueda en el registro: no hay datos sensibles. |
| RNF-26 | Solo el Administrador podrá consultar el registro de eventos, y nadie podrá modificarlo o eliminarlo desde la aplicación. | Técnico y Responsable reciben acceso denegado; no existen acciones de edición/eliminación. |
| RNF-27 | El registro de eventos debe conservarse 12 meses **[SUPUESTO]** y permitir filtros por usuario, fecha y operación. | Se consultan eventos de hace 12 meses y los filtros devuelven resultados correctos. |

## 9. Seguridad – Protección de datos y comunicaciones

| ID | Requisito no funcional | Criterio de verificación |
|---|---|---|
| RNF-28 | Todos los datos ingresados deben validarse en el servidor, y los caracteres especiales (comillas, signos de comparación, etiquetas) no deben alterar las consultas ni ejecutarse en pantalla. | Se ingresan cadenas de prueba de inyección en los formularios y no alteran los datos ni se ejecutan. |
| RNF-29 | La comunicación entre el navegador y el servidor debe realizarse mediante HTTPS. | Acceder por HTTP redirige a HTTPS o es rechazado. |
| RNF-30 | El sistema no debe mostrar a usuarios sin permiso información de equipos, direcciones IP o conexiones, ni siquiera mediante mensajes de error. | Con un usuario sin sesión, ninguna dirección devuelve datos de equipos. |

---

**Total: 30 requisitos no funcionales**, de los cuales 16 corresponden a seguridad (RNF-15 a RNF-30).
