# Infraestructura – NetManager

> Base: `ANALISIS_PROYECTO.md`, `REQUISITOS_FUNCIONALES.md` (RF-01 a RF-33) y `REQUISITOS_NO_FUNCIONALES.md` (RNF-01 a RNF-30).
> Precios: páginas oficiales de AWS (instancias T3), DigitalOcean (Droplet Pricing) y Hostinger (VPS), consultadas en noviembre de 2026. **[V]** = verificado en la página oficial; **[E]** = estimación propia; **[N]** = no verificado.

## 1. Requisitos tecnológicos

| Necesidad | Origen | Detalle |
|---|---|---|
| Aplicación web con backend propio | 8 procesos P1…P8 | Servidor con acceso root para ejecutar el backend y servir el frontend |
| Base de datos relacional | RF-02 (nombre/IP únicos), RF-09..RF-12 (puertos y conexiones), RF-23..RF-29 (problemas y reparaciones) | PostgreSQL instalable en el servidor |
| Revisiones programadas | RF-13..RF-16 | Tareas periódicas en el servidor (cron o planificador) con salida de red |
| Autenticación, roles y auditoría | RNF-15..RNF-30 | HTTPS, contraseñas con hash (`password_hash`), control por rol y registro inmutable |
| Rendimiento | RNF-04 (≤ 3 s), RNF-05 (reportes ≤ 10 s) | Recursos suficientes para 500 equipos y 100 000 resultados |
| Respaldos | Política de continuidad | Copias periódicas de PostgreSQL (`pg_dump`) |
| Software adicional | Servidor web / proxy inverso, Certbot | Requiere SSH y administración completa |

**Estimación [E]:** 2 vCPU y 2 GiB de RAM para app + PostgreSQL; 20–50 GB de disco al inicio.
**Nota operativa:** Para revisar equipos dentro de una red privada empresarial en producción se requerirá un agente local o túnel VPN.

## 2. Matriz comparativa de proveedores

| Característica | AWS EC2 t3.small | DigitalOcean Basic 2 GiB | Hostinger KVM 1 |
|---|---|---|---|
| Tipo | IaaS | IaaS / VPS | VPS autogestionado |
| CPU | 2 vCPU, base 20 % (ráfaga) [V] | 1 vCPU compartida [V] | 1 vCPU [V] |
| RAM | 2 GiB [V] | 2 GiB [V] | 4 GB [V] |
| Almacenamiento | EBS, aparte [N] | 50 GiB SSD [V] | 50 GB NVMe [V] |
| SO | Linux (Ubuntu Server) [V] | Linux (Ubuntu, Debian…) [V] | Linux con plantillas [V] |
| Lenguajes / BD | Cualquiera: se instala [E] | Cualquiera: se instala [E] | Cualquiera: acceso root [V] |
| SSH | Sí [E] | Sí [V] | Sí, más terminal web [V] |
| Respaldos | Snapshots EBS, de pago [N] | 20 % semanal / 30 % diario [V] | Semanales gratis + snapshots [V] |
| SSL/TLS | Let's Encrypt en la instancia [E] | Let's Encrypt [E] | Let's Encrypt [E] |
| Costo mensual | **$15.26** ($0.0209/h × 730 h, sin EBS/IPv4) [V]/[E] | **$12.00** [V] | **$6.49** promo 24 meses; $11.99 al renovar [V] |
| Costo anual | $183.08 sin EBS/IPv4 [E] | $144.00 [E] | $77.88 primer año; $143.88 renovado [E] |
| Limitaciones | Costos extra de disco, IP y tráfico | CPU compartida, sin reembolsos [V] | Sube al renovar, 1 vCPU, autogestionado |

## 3. Selección del modelo y motor de base de datos

| Criterio | Relacional (PostgreSQL) | No relacional |
|---|---|---|
| Datos de NetManager | Redes, grupos, equipos, puertos, conexiones, revisiones, avisos, problemas, reparaciones y usuarios con relaciones estrictas | Útil si la estructura cambiara sin esquema fijo |
| Integridad | Claves primarias, foráneas (`ON DELETE RESTRICT`), `UNIQUE` e índices únicos parciales | Validación delegada al código |
| Transacciones | ACID garantizado (RNF-09: convertir aviso en problema) | Limitado entre colecciones |
| Reportes (P8) | Consultas SQL con `JOIN`, filtros y exportación CSV (RF-30 a RF-33) | Menos natural para cruces complejos |

**Decisión: PostgreSQL 17 (relacional).** Se elige por su soporte nativo de tipos de red IPv4 (`INET`), restricciones `CHECK`, índices únicos parciales (para garantizar una sola IP activa o una sola conexión activa por puerto) y cumplimiento ACID.

## 4. Infraestructura seleccionada y entorno de desarrollo

- **Producción:** **AWS EC2 `t3.small` (Ubuntu Linux)** con PostgreSQL y el servidor backend en la misma instancia, Security Group con SSH restringido y puertos 80/443 públicos.
- **Desarrollo y pruebas (Laboratorio 13):** Ejecución local de **PostgreSQL + pgAdmin 4** para el modelo físico (`schema.sql` y `seed.sql`) y **Node.js + JSON Server** (`http://localhost:3000`) como API simulada para validar el prototipo frontend.

## 5. Justificación técnica y económica

- **Técnica:** 2 vCPU y 2 GiB soportan cómodamente el volumen de referencia (500 equipos y 100 000 resultados); PostgreSQL asegura integridad referencial y unicidad ante concurrencia (RNF-08).
- **Económica:** ≈ $183/año en cómputo AWS (más EBS e IPv4); se recomienda configurar alertas de facturación y usar `t3.micro` durante las pruebas en nube.
