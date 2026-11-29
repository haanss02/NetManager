# Usuarios de laboratorio — NetManager

El archivo `database/seed.sql` crea cuentas de laboratorio para probar los roles. Por seguridad, el repositorio no publica contraseñas reutilizables.

| Usuario | Rol |
|---|---|
| `admin` | administrador |
| `tecnico1` | técnico |
| `responsable` | responsable |

Después de ejecutar `database/seed.sql`, establezca una contraseña local para cada cuenta desde la carpeta `backend`:

```powershell
npm.cmd run user:set-password -- admin
npm.cmd run user:set-password -- tecnico1
npm.cmd run user:set-password -- responsable
```

La herramienta solicita la contraseña sin mostrarla en pantalla y almacena únicamente su hash bcrypt. Use contraseñas únicas de al menos 12 caracteres. No reutilice contraseñas personales ni las incorpore a archivos versionados.

Las cuentas y los datos de este archivo son exclusivamente de demostración. No utilice datos semilla en producción.
