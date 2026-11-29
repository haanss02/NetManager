# Publicación en GitHub

1. Instale Git for Windows.
2. Abra PowerShell en la carpeta raíz del proyecto (donde están `AGENTS.md`, `README.md`, `backend`, `frontend`, `database` y `docs`).
3. Configure Git una vez:
   ```powershell
   git config --global user.name "Hans"
   git config --global user.email "TU_CORREO"
   ```
4. Inicialice y revise:
   ```powershell
   git init
   git add .
   git status
   ```
5. Asegúrese de que `.env`, `node_modules`, logs y secretos no aparezcan. Si aparecen, deténgase.
6. Cree el commit:
   ```powershell
   git commit -m "feat: completa modulos de gestion y monitoreo NetManager"
   git branch -M main
   ```
7. Cree en GitHub un repositorio vacío `NetManager` y conecte la URL HTTPS real:
   ```powershell
   git remote add origin https://github.com/TU_USUARIO/NetManager.git
   git push -u origin main
   ```
8. La etiqueta `v1.0` debe crearse solo después de que las pruebas de integración, seguridad, interfaz y despliegue limpio estén aprobadas:
   ```powershell
   git tag v1.0
   git push origin v1.0
   ```

Nunca suba `backend/.env`, credenciales de PostgreSQL, JWT_SECRET ni tokens.
