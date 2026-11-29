const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const pool = require('../../config/db');
const { loadEnv } = require('../../config/env');
const { authenticate } = require('../../middlewares/auth');
const { AppError } = require('../../utils/errors');
const { writeAudit } = require('../../utils/audit');
const router = express.Router(); const env = loadEnv();
const publicUser = u => ({ id:u.id, nombre_usuario:u.nombre_usuario, nombre_completo:u.nombre_completo, correo_electronico:u.correo_electronico, rol_id:u.rol_id, rol_nombre:u.rol_nombre, activo:u.activo, ultimo_acceso:u.ultimo_acceso });
router.post('/login', async (req,res,next) => {
  const client = await pool.connect();
  try {
    const { nombre_usuario, password } = req.body || {};
    if (!nombre_usuario || !password || typeof nombre_usuario !== 'string' || typeof password !== 'string') throw new AppError(400,'VALIDACION_FALLIDA','Ingrese nombre de usuario y contraseña.',[{campo:'credenciales',mensaje:'Ambos campos son obligatorios.'}]);
    const result = await client.query(`SELECT u.*, r.nombre AS rol_nombre FROM usuario u JOIN rol r ON r.id=u.rol_id WHERE u.nombre_usuario=$1`, [nombre_usuario.trim().toLowerCase()]);
    const user = result.rows[0];
    if (!user) {
      await writeAudit(client,{operacion:'inicio_sesion',tablaAfectada:'usuario',resultado:'fallido',direccionIp:req.ip,detalles:'Intento de acceso con usuario no reconocido'});
      throw new AppError(401,'CREDENCIALES_INVALIDAS','Credenciales inválidas o cuenta temporalmente bloqueada.');
    }
    if (!user.activo) { await writeAudit(client,{usuarioId:user.id,operacion:'inicio_sesion',tablaAfectada:'usuario',registroId:user.id,resultado:'fallido',direccionIp:req.ip,detalles:'Intento de acceso a cuenta inactiva'}); throw new AppError(403,'CUENTA_INACTIVA','Su cuenta se encuentra inactiva. Contacte al Administrador.'); }
    if (user.bloqueado_hasta && new Date(user.bloqueado_hasta) > new Date()) { await writeAudit(client,{usuarioId:user.id,operacion:'inicio_sesion',tablaAfectada:'usuario',registroId:user.id,resultado:'fallido',direccionIp:req.ip,detalles:'Intento de acceso durante bloqueo temporal'}); throw new AppError(401,'CREDENCIALES_INVALIDAS','Credenciales inválidas o cuenta temporalmente bloqueada.'); }
    const valid = await bcrypt.compare(password,user.password_hash);
    if (!valid) {
      const attempts = user.intentos_fallidos + 1;
      const blocked = attempts >= 5;
      await client.query('UPDATE usuario SET intentos_fallidos=$1, bloqueado_hasta=$2 WHERE id=$3',[blocked?0:attempts,blocked?new Date(Date.now()+15*60*1000):null,user.id]);
      await writeAudit(client,{usuarioId:user.id,operacion:'inicio_sesion',tablaAfectada:'usuario',registroId:user.id,resultado:'fallido',direccionIp:req.ip,detalles:'Credenciales rechazadas'});
      throw new AppError(401,'CREDENCIALES_INVALIDAS','Credenciales inválidas o cuenta temporalmente bloqueada.');
    }
    await client.query('UPDATE usuario SET intentos_fallidos=0, bloqueado_hasta=NULL, ultimo_acceso=NOW() WHERE id=$1',[user.id]);
    const jti = crypto.randomUUID();
    const token = jwt.sign({ rol:user.rol_nombre, jti },env.jwtSecret,{ subject:String(user.id),expiresIn:env.jwtExpiresIn });
    await writeAudit(client,{usuarioId:user.id,operacion:'inicio_sesion',tablaAfectada:'usuario',registroId:user.id,resultado:'exitoso',direccionIp:req.ip,detalles:'Autenticación exitosa'});
    const updated = { ...user, ultimo_acceso:new Date().toISOString() };
    res.json({exito:true,mensaje:'Inicio de sesión exitoso.',datos:{token,usuario:publicUser(updated)}});
  } catch(err) { next(err); } finally { client.release(); }
});
router.post('/logout', authenticate, async (req,res,next) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const exp = new Date(req.tokenPayload.exp*1000);
    await client.query('INSERT INTO sesion_revocada (jti,usuario_id,expira_en) VALUES ($1,$2,$3) ON CONFLICT (jti) DO NOTHING',[req.tokenPayload.jti,req.user.id,exp]);
    await writeAudit(client,{usuarioId:req.user.id,operacion:'cierre_sesion',tablaAfectada:'usuario',registroId:req.user.id,resultado:'exitoso',direccionIp:req.ip,detalles:'Cierre de sesión'});
    await client.query('COMMIT'); res.status(204).end();
  } catch(err) { await client.query('ROLLBACK'); next(err); } finally { client.release(); }
});
router.get('/me',authenticate,(req,res)=>res.json({exito:true,datos:{usuario:req.user}}));
module.exports = router;
