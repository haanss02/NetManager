# NetManager Backend — Laboratorio 14

## Requisitos
- Node.js 22.12 o superior.
- PostgreSQL 17 y una base de datos local `proyecto_db`.
- Visual Studio Code con extensión REST Client (opcional).

## Instalación en Windows (PowerShell)

1. Crear la base desde pgAdmin o psql:
   ```sql
   CREATE DATABASE proyecto_db;
   ```
2. Abrir terminal en `backend/` e instalar:
   ```powershell
   npm install
   Copy-Item .env.example .env
   ```
3. Editar `.env`: colocar usuario/contraseña reales de PostgreSQL y un `JWT_SECRET` aleatorio de 32 caracteres o más. Mantener `CORS_ORIGIN=http://127.0.0.1:5500` si se usa Live Server con ese puerto.
4. Ejecutar el esquema y la semilla:
   ```powershell
   npm run db:schema
   npm run db:seed
   ```
5. Iniciar el servidor:
   ```powershell
   npm run dev
   ```
6. Verificar `http://localhost:4000/api/health`. Debe indicar `servidor: activo` y `base_datos: conectada`.

## Frontend
Abrir `frontend/index.html` con Live Server usando el origen definido en `CORS_ORIGIN`.

## Pruebas
```powershell
npm test
```
Las pruebas HTTP se encuentran en `tests/api.http`. Ejecutarlas después de iniciar backend y base de datos; ejecutar primero las tres peticiones de login para guardar los tokens REST Client.

## Contraseñas de cuentas de laboratorio
Ver `../docs/USUARIOS_PRUEBA.md`. El repositorio no incluye contraseñas por defecto. Después de sembrar la base, ejecute `npm run user:set-password -- <usuario>` desde esta carpeta. La herramienta solicita una contraseña sin mostrarla en pantalla.

## Alcance
P1 inventario; P2 redes/grupos; P3 puertos/conexiones; P4 configuración de revisiones; P5 resultados ICMP; P6 avisos; P7 problemas/reparaciones; P8 reportes CSV. Las rutas P2–P8 están agrupadas en `src/modules/core/core.routes.js`. El monitoreo periódico de redes privadas se realiza con el agente local de `../agent/`; el endpoint de sondeo manual ejecuta ping desde el host del backend. Revisar `../docs/INFORME_VALIDACION.md` para las pruebas pendientes y limitaciones.
