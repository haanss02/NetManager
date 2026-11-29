const express = require('express');
const os = require('os');
const { execFile } = require('child_process');
const { promisify } = require('util');
const pool = require('../../config/db');
const { authenticate, authorize } = require('../../middlewares/auth');
const { AppError } = require('../../utils/errors');
const { writeAudit } = require('../../utils/audit');
const execFileAsync = promisify(execFile);
const router = express.Router(); router.use(authenticate);
const admin = authorize('administrador');
const tech = authorize('administrador','tecnico');
const all = authorize('administrador','tecnico','responsable');
const send = (res, datos, mensaje) => res.json({exito:true, ...(mensaje?{mensaje}:{}), datos});
const id = v => /^[1-9]\d*$/.test(String(v ?? '')) && Number.isSafeInteger(Number(v));
const required = (obj, keys) => keys.filter(k => obj[k]===undefined || obj[k]===null || obj[k]==='');
async function audit(req, op, table, rid, details) { await writeAudit(pool,{usuarioId:req.user.id,operacion:op,tablaAfectada:table,registroId:rid,direccionIp:req.ip,detalles:details}); }

// P2: redes y grupos
router.get('/redes', all, async(req,res,next)=>{try{send(res,(await pool.query('SELECT id,nombre,direccion_red::text,prefijo,descripcion FROM red ORDER BY nombre')).rows)}catch(e){next(e)}});
router.post('/redes', admin, async(req,res,next)=>{try{const m=required(req.body,['nombre','direccion_red','prefijo']);if(m.length)throw new AppError(400,'VALIDACION_FALLIDA',`Campos requeridos: ${m.join(', ')}`);const r=await pool.query('INSERT INTO red(nombre,direccion_red,prefijo,descripcion) VALUES($1,$2,$3,$4) RETURNING *',[req.body.nombre.trim(),req.body.direccion_red,Number(req.body.prefijo),req.body.descripcion||null]);await audit(req,'alta','red',r.rows[0].id,'Alta de red');res.status(201);send(res,r.rows[0],'Red registrada.')}catch(e){next(e)}});
router.put('/redes/:id', admin, async(req,res,next)=>{try{const r=await pool.query('UPDATE red SET nombre=$1,direccion_red=$2,prefijo=$3,descripcion=$4 WHERE id=$5 RETURNING *',[req.body.nombre,req.body.direccion_red,Number(req.body.prefijo),req.body.descripcion||null,req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Red no encontrada.');await audit(req,'modificacion','red',req.params.id,'Modificación de red');send(res,r.rows[0],'Red actualizada.')}catch(e){next(e)}});
router.delete('/redes/:id',admin,async(req,res,next)=>{try{const r=await pool.query('DELETE FROM red WHERE id=$1 RETURNING id',[req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Red no encontrada.');send(res,r.rows[0],'Red eliminada.')}catch(e){next(e)}});
router.get('/grupos',all,async(req,res,next)=>{try{send(res,(await pool.query('SELECT id,nombre,descripcion FROM grupo ORDER BY nombre')).rows)}catch(e){next(e)}});
router.post('/grupos',admin,async(req,res,next)=>{try{const m=required(req.body,['nombre']);if(m.length)throw new AppError(400,'VALIDACION_FALLIDA','El nombre es obligatorio.');const r=await pool.query('INSERT INTO grupo(nombre,descripcion) VALUES($1,$2) RETURNING *',[req.body.nombre.trim(),req.body.descripcion||null]);await audit(req,'alta','grupo',r.rows[0].id,'Alta de grupo');res.status(201);send(res,r.rows[0],'Grupo registrado.')}catch(e){next(e)}});
router.put('/grupos/:id',admin,async(req,res,next)=>{try{const r=await pool.query('UPDATE grupo SET nombre=$1,descripcion=$2 WHERE id=$3 RETURNING *',[req.body.nombre,req.body.descripcion||null,req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Grupo no encontrado.');await audit(req,'modificacion','grupo',req.params.id,'Modificación de grupo');send(res,r.rows[0],'Grupo actualizado.')}catch(e){next(e)}});
router.delete('/grupos/:id',admin,async(req,res,next)=>{try{const r=await pool.query('DELETE FROM grupo WHERE id=$1 RETURNING id',[req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Grupo no encontrado.');send(res,r.rows[0],'Grupo eliminado.')}catch(e){next(e)}});

// P3: puertos y conexiones
router.get('/puertos',all,async(req,res,next)=>{try{const vals=[];let where='';if(req.query.equipo_id){vals.push(req.query.equipo_id);where=' WHERE p.equipo_id=$1'}const r=await pool.query(`SELECT p.*,e.nombre equipo_nombre FROM puerto p JOIN equipo e ON e.id=p.equipo_id${where} ORDER BY e.nombre,p.nombre`,vals);send(res,r.rows)}catch(e){next(e)}});
router.post('/puertos',admin,async(req,res,next)=>{try{const m=required(req.body,['equipo_id','nombre','tipo_interfaz']);if(m.length)throw new AppError(400,'VALIDACION_FALLIDA',`Campos requeridos: ${m.join(', ')}`);const r=await pool.query('INSERT INTO puerto(equipo_id,nombre,tipo_interfaz,estado) SELECT $1,$2,$3,$4 WHERE EXISTS(SELECT 1 FROM equipo WHERE id=$1 AND estado<>\'dado_de_baja\') RETURNING *',[req.body.equipo_id,req.body.nombre,req.body.tipo_interfaz,req.body.estado||'activo']);if(!r.rowCount)throw new AppError(409,'EQUIPO_NO_DISPONIBLE','El equipo no existe o está dado de baja.');res.status(201);send(res,r.rows[0],'Puerto registrado.')}catch(e){next(e)}});
router.patch('/puertos/:id',admin,async(req,res,next)=>{try{const r=await pool.query('UPDATE puerto SET estado=$1 WHERE id=$2 RETURNING *',[req.body.estado,req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Puerto no encontrado.');send(res,r.rows[0],'Puerto actualizado.')}catch(e){next(e)}});
router.get('/conexiones',all,async(req,res,next)=>{try{const r=await pool.query(`SELECT c.*,po.nombre puerto_origen,eo.nombre equipo_origen,pd.nombre puerto_destino,ed.nombre equipo_destino FROM conexion c JOIN puerto po ON po.id=c.puerto_origen_id JOIN equipo eo ON eo.id=po.equipo_id JOIN puerto pd ON pd.id=c.puerto_destino_id JOIN equipo ed ON ed.id=pd.equipo_id WHERE ($1::text IS NULL OR c.estado=$1) ORDER BY c.id DESC`,[req.query.estado||null]);send(res,r.rows)}catch(e){next(e)}});
router.post('/conexiones',admin,async(req,res,next)=>{const c=await pool.connect();try{const m=required(req.body,['puerto_origen_id','puerto_destino_id','tipo_medio']);if(m.length)throw new AppError(400,'VALIDACION_FALLIDA',`Campos requeridos: ${m.join(', ')}`);await c.query('BEGIN');const p=await c.query('SELECT p.id,p.equipo_id,e.estado FROM puerto p JOIN equipo e ON e.id=p.equipo_id WHERE p.id=ANY($1::bigint[]) FOR UPDATE',[ [req.body.puerto_origen_id,req.body.puerto_destino_id] ]);if(p.rowCount!==2)throw new AppError(404,'PUERTO_NO_ENCONTRADO','Seleccione dos puertos existentes.');if(p.rows[0].equipo_id===p.rows[1].equipo_id)throw new AppError(409,'MISMO_EQUIPO','No se puede conectar un equipo consigo mismo.');if(p.rows.some(x=>x.estado==='dado_de_baja'))throw new AppError(409,'EQUIPO_DADO_DE_BAJA','No se pueden conectar equipos dados de baja.');const r=await c.query('INSERT INTO conexion(puerto_origen_id,puerto_destino_id,tipo_medio,estado) VALUES($1,$2,$3,\'activa\') RETURNING *',[req.body.puerto_origen_id,req.body.puerto_destino_id,req.body.tipo_medio]);await c.query('COMMIT');res.status(201);send(res,r.rows[0],'Conexión creada.')}catch(e){await c.query('ROLLBACK');next(e)}finally{c.release()}});
router.patch('/conexiones/:id/desactivar',admin,async(req,res,next)=>{try{const r=await pool.query("UPDATE conexion SET estado='inactiva',fecha_desconexion=NOW() WHERE id=$1 AND estado='activa' RETURNING *",[req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Conexión activa no encontrada.');send(res,r.rows[0],'Conexión desactivada; se conserva el historial.')}catch(e){next(e)}});

// P4: config de revisiones
router.get('/configuraciones-revision',all,async(req,res,next)=>{try{send(res,(await pool.query('SELECT cr.*,e.nombre equipo_nombre,e.direccion_ip::text FROM configuracion_revision cr JOIN equipo e ON e.id=cr.equipo_id ORDER BY e.nombre')).rows)}catch(e){next(e)}});
router.post('/configuraciones-revision',admin,async(req,res,next)=>{try{const m=required(req.body,['equipo_id','frecuencia_minutos']);if(m.length)throw new AppError(400,'VALIDACION_FALLIDA',`Campos requeridos: ${m.join(', ')}`);const r=await pool.query("INSERT INTO configuracion_revision(equipo_id,frecuencia_minutos,metodo,fallos_consecutivos_aviso,activa) SELECT id,$2,'ping',$3,TRUE FROM equipo WHERE id=$1 AND estado='activo' RETURNING *",[req.body.equipo_id,Number(req.body.frecuencia_minutos),Number(req.body.fallos_consecutivos_aviso||3)]);if(!r.rowCount)throw new AppError(409,'EQUIPO_NO_ACTIVO','Solo se configura monitoreo para equipos activos.');res.status(201);send(res,r.rows[0],'Revisión programada.')}catch(e){next(e)}});
router.put('/configuraciones-revision/:id',admin,async(req,res,next)=>{try{const r=await pool.query('UPDATE configuracion_revision SET frecuencia_minutos=$1,fallos_consecutivos_aviso=$2,activa=$3,fecha_modificacion=NOW() WHERE id=$4 RETURNING *',[Number(req.body.frecuencia_minutos),Number(req.body.fallos_consecutivos_aviso||3),req.body.activa!==false,req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Configuración no encontrada.');send(res,r.rows[0],'Configuración actualizada.')}catch(e){next(e)}});
router.delete('/configuraciones-revision/:id',admin,async(req,res,next)=>{try{const r=await pool.query('UPDATE configuracion_revision SET activa=FALSE,fecha_modificacion=NOW() WHERE id=$1 RETURNING *',[req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Configuración no encontrada.');send(res,r.rows[0],'Revisión pausada.')}catch(e){next(e)}});

// P5: resultados, sondeo manual permitido a Admin/Técnico
async function ping(host){const win=process.platform==='win32';const args=win?['-n','1','-w','1800',host]:['-c','1','-W','2',host];const start=Date.now();try{const {stdout}=await execFileAsync(win?'ping':'ping',args,{timeout:3000,windowsHide:true});const ms=(stdout.match(/(?:time|tiempo)[=<]\s*([\d.]+)/i)||[])[1];return {respondio:true,tiempo:ms?Number(ms):Date.now()-start,observacion:'Respuesta ICMP recibida.'}}catch{return {respondio:false,tiempo:null,observacion:'Sin respuesta ICMP dentro del tiempo límite.'}}}
async function saveProbe(equipo, origen='automatico', usuarioId=null){const r=await ping(equipo.direccion_ip);await pool.query('INSERT INTO resultado_revision(equipo_id,respondio,tiempo_respuesta_ms,origen,usuario_id,observacion) VALUES($1,$2,$3,$4,$5,$6)',[equipo.id,r.respondio,r.tiempo,origen,usuarioId,r.observacion]);if(origen==='automatico'){const c=await pool.query('SELECT fallos_consecutivos_aviso FROM configuracion_revision WHERE equipo_id=$1',[equipo.id]);if(c.rowCount){const n=await pool.query('SELECT COUNT(*)::int n FROM (SELECT respondio FROM resultado_revision WHERE equipo_id=$1 ORDER BY fecha_hora DESC LIMIT $2) x WHERE respondio=FALSE',[equipo.id,c.rows[0].fallos_consecutivos_aviso]);if(n.rows[0].n===c.rows[0].fallos_consecutivos_aviso){await pool.query("INSERT INTO aviso(equipo_id,motivo,estado) SELECT $1,$2,'nuevo' WHERE NOT EXISTS(SELECT 1 FROM aviso WHERE equipo_id=$1 AND estado IN ('nuevo','reconocido'))",[equipo.id,`${n.rows[0].n} fallos consecutivos sin respuesta. Se requiere revisión técnica.`]);}}}return r;}
router.get('/resultados-revision',all,async(req,res,next)=>{try{const r=await pool.query('SELECT rr.*,e.nombre equipo_nombre,e.direccion_ip::text FROM resultado_revision rr JOIN equipo e ON e.id=rr.equipo_id WHERE ($1::bigint IS NULL OR equipo_id=$1) ORDER BY fecha_hora DESC LIMIT 500',[req.query.equipo_id||null]);send(res,r.rows)}catch(e){next(e)}});
router.post('/resultados-revision/sondeo/:equipoId',tech,async(req,res,next)=>{try{const e=await pool.query("SELECT id,nombre,direccion_ip::text FROM equipo WHERE id=$1 AND estado='activo'",[req.params.equipoId]);if(!e.rowCount)throw new AppError(404,'EQUIPO_NO_DISPONIBLE','Equipo activo no encontrado.');const result=await saveProbe(e.rows[0],'manual',req.user.id);send(res,result,'Sondeo manual completado.')}catch(e){next(e)}});

// P6: avisos y conversión atómica a problema
router.get('/avisos',all,async(req,res,next)=>{try{const r=await pool.query('SELECT a.*,e.nombre equipo_nombre,e.direccion_ip::text FROM aviso a JOIN equipo e ON e.id=a.equipo_id WHERE ($1::text IS NULL OR a.estado=$1) ORDER BY a.fecha_hora DESC',[req.query.estado||null]);send(res,r.rows)}catch(e){next(e)}});
router.patch('/avisos/:id/reconocer',admin,async(req,res,next)=>{try{const r=await pool.query("UPDATE aviso SET estado='reconocido',usuario_gestion_id=$1,fecha_gestion=NOW() WHERE id=$2 AND estado='nuevo' RETURNING *",[req.user.id,req.params.id]);if(!r.rowCount)throw new AppError(409,'ESTADO_INVALIDO','Aviso no disponible para reconocer.');send(res,r.rows[0],'Aviso reconocido.')}catch(e){next(e)}});
router.patch('/avisos/:id/descartar',admin,async(req,res,next)=>{try{if(!String(req.body.comentario_descarte||'').trim())throw new AppError(400,'COMENTARIO_REQUERIDO','Debe justificar el descarte.');const r=await pool.query("UPDATE aviso SET estado='descartado',comentario_descarte=$1,usuario_gestion_id=$2,fecha_gestion=NOW() WHERE id=$3 AND estado IN ('nuevo','reconocido') RETURNING *",[req.body.comentario_descarte,req.user.id,req.params.id]);if(!r.rowCount)throw new AppError(409,'ESTADO_INVALIDO','Aviso no disponible para descartar.');send(res,r.rows[0],'Aviso descartado.')}catch(e){next(e)}});
router.post('/avisos/:id/convertir-problema',admin,async(req,res,next)=>{const c=await pool.connect();try{await c.query('BEGIN');const a=await c.query("SELECT * FROM aviso WHERE id=$1 AND estado IN ('nuevo','reconocido') FOR UPDATE",[req.params.id]);if(!a.rowCount)throw new AppError(409,'AVISO_NO_DISPONIBLE','El aviso ya fue gestionado.');const p=await c.query("INSERT INTO problema(equipo_id,descripcion,prioridad,estado,origen,aviso_id,usuario_registro_id,tecnico_asignado_id) VALUES($1,$2,$3,'abierto','aviso',$4,$5,$6) RETURNING *",[a.rows[0].equipo_id,req.body.descripcion||a.rows[0].motivo,req.body.prioridad||'media',req.params.id,req.user.id,req.body.tecnico_asignado_id||null]);await c.query("UPDATE aviso SET estado='convertido_en_problema',usuario_gestion_id=$1,fecha_gestion=NOW() WHERE id=$2",[req.user.id,req.params.id]);await c.query('COMMIT');res.status(201);send(res,p,'Aviso convertido en problema.')}catch(e){await c.query('ROLLBACK');next(e)}finally{c.release()}});

// P7: problemas y reparaciones
router.get('/problemas',all,async(req,res,next)=>{try{const r=await pool.query('SELECT p.*,e.nombre equipo_nombre,u.nombre_completo tecnico_nombre FROM problema p JOIN equipo e ON e.id=p.equipo_id LEFT JOIN usuario u ON u.id=p.tecnico_asignado_id WHERE ($1::text IS NULL OR p.estado=$1) AND ($2::text IS NULL OR p.prioridad=$2) AND ($3::bigint IS NULL OR p.equipo_id=$3) ORDER BY p.fecha_creacion DESC',[req.query.estado||null,req.query.prioridad||null,req.query.equipo_id||null]);send(res,r.rows)}catch(e){next(e)}});
router.get('/problemas/:id',all,async(req,res,next)=>{try{if(!id(req.params.id))throw new AppError(400,'ID_INVALIDO','El identificador del problema no es válido.');const r=await pool.query('SELECT p.*,e.nombre equipo_nombre,e.direccion_ip::text equipo_ip,u.nombre_completo tecnico_nombre,u.nombre_usuario tecnico_usuario,ur.nombre_completo usuario_registro_nombre FROM problema p JOIN equipo e ON e.id=p.equipo_id LEFT JOIN usuario u ON u.id=p.tecnico_asignado_id LEFT JOIN usuario ur ON ur.id=p.usuario_registro_id WHERE p.id=$1',[req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Problema no encontrado.');send(res,r.rows[0])}catch(e){next(e)}});
router.post('/problemas',tech,async(req,res,next)=>{try{const m=required(req.body,['equipo_id','descripcion','prioridad']);if(m.length)throw new AppError(400,'VALIDACION_FALLIDA',`Campos requeridos: ${m.join(', ')}`);const r=await pool.query("INSERT INTO problema(equipo_id,descripcion,prioridad,estado,origen,usuario_registro_id) VALUES($1,$2,$3,'abierto','manual',$4) RETURNING *",[req.body.equipo_id,req.body.descripcion,req.body.prioridad,req.user.id]);res.status(201);send(res,r.rows[0],'Problema registrado.')}catch(e){next(e)}});
router.patch('/problemas/:id/asignar',admin,async(req,res,next)=>{try{if(!id(req.params.id)||!id(req.body.tecnico_asignado_id))throw new AppError(400,'ID_INVALIDO','Seleccione un problema y un técnico válidos.');const u=await pool.query("SELECT u.id FROM usuario u JOIN rol r ON r.id=u.rol_id WHERE u.id=$1 AND r.nombre='tecnico' AND u.activo=TRUE",[req.body.tecnico_asignado_id]);if(!u.rowCount)throw new AppError(400,'TECNICO_INVALIDO','Seleccione un técnico activo.');const r=await pool.query("UPDATE problema SET tecnico_asignado_id=$1,estado='asignado' WHERE id=$2 AND estado IN ('abierto','asignado') RETURNING *",[req.body.tecnico_asignado_id,req.params.id]);if(!r.rowCount)throw new AppError(404,'NO_ENCONTRADO','Problema no encontrado o no asignable.');send(res,r.rows[0],'Técnico asignado.')}catch(e){next(e)}});
router.get('/reparaciones',all,async(req,res,next)=>{try{const r=await pool.query('SELECT r.*,p.descripcion problema_descripcion,u.nombre_completo tecnico_nombre FROM reparacion r JOIN problema p ON p.id=r.problema_id JOIN usuario u ON u.id=r.tecnico_id WHERE ($1::bigint IS NULL OR r.problema_id=$1) ORDER BY r.fecha_hora_inicio DESC',[req.query.problema_id||null]);send(res,r.rows)}catch(e){next(e)}});
router.post('/reparaciones',tech,async(req,res,next)=>{
  try {
    const m=required(req.body,[
      'problema_id',
      'fecha_hora_inicio',
      'fecha_hora_fin',
      'acciones_realizadas'
    ]);

    if(m.length)
      throw new AppError(400,'VALIDACION_FALLIDA',
        `Campos requeridos: ${m.join(', ')}`);

    const p=await pool.query(
      'SELECT tecnico_asignado_id FROM problema WHERE id=$1',
      [req.body.problema_id]
    );

    if(!p.rowCount)
      throw new AppError(404,'NO_ENCONTRADO','Problema no encontrado.');

    if(req.user.rol_nombre==='tecnico' &&
       Number(p.rows[0].tecnico_asignado_id)!==Number(req.user.id))
      throw new AppError(403,'NO_ASIGNADO',
        'Solo puede registrar reparaciones en problemas asignados a usted.');

    const solucionado=req.body.solucionado===true;

    const r=await pool.query(
      `INSERT INTO reparacion
      (problema_id,tecnico_id,fecha_hora_inicio,fecha_hora_fin,acciones_realizadas,solucionado)
      VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,
      [
        req.body.problema_id,
        req.user.id,
        req.body.fecha_hora_inicio,
        req.body.fecha_hora_fin,
        req.body.acciones_realizadas,
        solucionado
      ]
    );

    await pool.query(
      `UPDATE problema SET estado=$1
       WHERE id=$2 AND estado IN ('abierto','asignado','en_reparacion')`,
      [
        solucionado ? 'resuelto' : 'en_reparacion',
        req.body.problema_id
      ]
    );

    res.status(201);
    send(res,r.rows[0],'Informe de reparación registrado.');
  } catch(e) {
    next(e);
  }
});

router.patch('/problemas/:id/resolver',tech,async(req,res,next)=>{try{const p=await pool.query('SELECT tecnico_asignado_id FROM problema WHERE id=$1',[req.params.id]);if(!p.rowCount)throw new AppError(404,'NO_ENCONTRADO','Problema no encontrado.');if(req.user.rol_nombre==='tecnico'&&p.rows[0].tecnico_asignado_id!==req.user.id)throw new AppError(403,'NO_ASIGNADO','No está asignado a este problema.');const rep=await pool.query('SELECT 1 FROM reparacion WHERE problema_id=$1 AND solucionado=TRUE',[req.params.id]);if(!rep.rowCount)throw new AppError(409,'REPARACION_PENDIENTE','Registre una reparación solucionada antes de resolver.');const r=await pool.query("UPDATE problema SET estado='resuelto' WHERE id=$1 RETURNING *",[req.params.id]);send(res,r.rows[0],'Problema resuelto.')}catch(e){next(e)}});
router.patch('/problemas/:id/cerrar',admin,async(req,res,next)=>{try{const r=await pool.query("UPDATE problema SET estado='cerrado',fecha_cierre=NOW() WHERE id=$1 AND estado='resuelto' RETURNING *",[req.params.id]);if(!r.rowCount)throw new AppError(409,'ESTADO_INVALIDO','Solo se puede cerrar un problema resuelto.');send(res,r.rows[0],'Problema cerrado.')}catch(e){next(e)}});
router.patch('/problemas/:id/reabrir',admin,async(req,res,next)=>{try{if(!String(req.body.motivo_reapertura||'').trim())throw new AppError(400,'MOTIVO_REQUERIDO','Indique el motivo de reapertura.');const r=await pool.query("UPDATE problema SET estado='abierto',fecha_cierre=NULL,motivo_reapertura=$1 WHERE id=$2 AND estado IN ('resuelto','cerrado') RETURNING *",[req.body.motivo_reapertura,req.params.id]);if(!r.rowCount)throw new AppError(409,'ESTADO_INVALIDO','Solo se puede reabrir un problema resuelto o cerrado.');send(res,r.rows[0],'Problema reabierto.')}catch(e){next(e)}});

// P8: reportes CSV y vistas
router.get('/reportes/:tipo',all,async(req,res,next)=>{try{let sql;if(req.params.tipo==='inventario')sql=`SELECT e.nombre,e.tipo,e.direccion_ip::text,e.marca,e.modelo,e.ubicacion,e.estado,r.nombre red,g.nombre grupo FROM equipo e JOIN red r ON r.id=e.red_id JOIN grupo g ON g.id=e.grupo_id WHERE ($1::text IS NULL OR e.tipo=$1) AND ($2::text IS NULL OR e.estado=$2) AND ($3::bigint IS NULL OR e.red_id=$3) AND ($4::bigint IS NULL OR e.grupo_id=$4) ORDER BY e.nombre`;else if(req.params.tipo==='problemas')sql=`SELECT p.id,e.nombre equipo,p.descripcion,p.prioridad,p.estado,p.fecha_creacion,u.nombre_completo tecnico FROM problema p JOIN equipo e ON e.id=p.equipo_id LEFT JOIN usuario u ON u.id=p.tecnico_asignado_id WHERE ($1::text IS NULL OR p.estado=$1) AND ($2::text IS NULL OR p.prioridad=$2) ORDER BY p.fecha_creacion DESC`;else if(req.params.tipo==='reparaciones')sql=`SELECT r.id,p.id problema_id,e.nombre equipo,u.nombre_completo tecnico,r.fecha_hora_inicio,r.fecha_hora_fin,r.acciones_realizadas,r.solucionado FROM reparacion r JOIN problema p ON p.id=r.problema_id JOIN equipo e ON e.id=p.equipo_id JOIN usuario u ON u.id=r.tecnico_id WHERE ($1::date IS NULL OR r.fecha_hora_inicio::date >= $1) AND ($2::date IS NULL OR r.fecha_hora_fin::date <= $2) AND ($3::bigint IS NULL OR r.tecnico_id=$3) ORDER BY r.fecha_hora_inicio DESC`;else throw new AppError(400,'REPORTE_INVALIDO','Tipos permitidos: inventario, problemas, reparaciones.');const args=req.params.tipo==='inventario'?[req.query.tipo||null,req.query.estado||null,req.query.red_id||null,req.query.grupo_id||null]:req.params.tipo==='problemas'?[req.query.estado||null,req.query.prioridad||null]:[req.query.desde||null,req.query.hasta||null,req.query.tecnico_id||null];const r=await pool.query(sql,args);if(req.query.formato==='csv'){const rows=r.rows;const keys=rows.length?Object.keys(rows[0]):[];const headerLabels={direccion_ip:'Dirección IP',fecha_creacion:'Fecha de registro',fecha_hora_inicio:'Inicio de la reparación',fecha_hora_fin:'Fin de la reparación',acciones_realizadas:'Acciones realizadas',problema_id:'Problema asociado',tipo:'Tipo de equipo',estado:'Estado',prioridad:'Prioridad',tecnico:'Técnico asignado',red:'Red',grupo:'Grupo',ubicacion:'Ubicación',solucionado:'Falla solucionada'};const enumLabels={servidor_fisico:'Servidor físico',servidor_virtual:'Servidor virtual',pc_escritorio:'PC de escritorio',punto_acceso_wifi:'Punto de acceso Wi-Fi',camara_ip:'Cámara IP',en_mantenimiento:'En mantenimiento',dado_de_baja:'Dado de baja',en_reparacion:'En reparación',critica:'Crítica',automatico:'Automático',convertido_en_problema:'Convertido en problema'};const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const format=(key,value)=>{if(value===null||value===undefined)return '';if(typeof value==='boolean')return value?'Sí':'No';const text=String(value);return enumLabels[text]||text.replaceAll('_',' ')};const csv='\uFEFF'+[keys.map(k=>esc(headerLabels[k]||k.replaceAll('_',' '))).join(','),...rows.map(row=>keys.map(k=>esc(format(k,row[k]))).join(','))].join('\r\n');res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition',`attachment; filename="netmanager-${req.params.tipo}.csv"`);return res.send(csv)}send(res,r.rows)}catch(e){next(e)}});
router.get('/auditoria',admin,async(req,res,next)=>{try{const r=await pool.query('SELECT * FROM auditoria WHERE ($1::bigint IS NULL OR usuario_id=$1) AND ($2::text IS NULL OR operacion=$2) ORDER BY fecha_hora DESC LIMIT 500',[req.query.usuario_id||null,req.query.operacion||null]);send(res,r.rows)}catch(e){next(e)}});

// Dashboard aggregates
router.get('/dashboard',all,async(req,res,next)=>{try{const [eq,pro,alerts,last]=await Promise.all([pool.query("SELECT COUNT(*)::int total,COUNT(*) FILTER(WHERE estado='activo')::int activos,COUNT(*) FILTER(WHERE estado='en_mantenimiento')::int mantenimiento FROM equipo WHERE estado<>'dado_de_baja'"),pool.query("SELECT COUNT(*)::int total,COUNT(*) FILTER(WHERE estado NOT IN ('resuelto','cerrado'))::int pendientes FROM problema"),pool.query("SELECT COUNT(*)::int total FROM aviso WHERE estado IN ('nuevo','reconocido')"),pool.query('SELECT e.nombre,rr.respondio,rr.tiempo_respuesta_ms,rr.fecha_hora FROM resultado_revision rr JOIN equipo e ON e.id=rr.equipo_id ORDER BY rr.fecha_hora DESC LIMIT 10')]);send(res,{equipos:eq.rows[0],problemas:pro.rows[0],avisos_pendientes:alerts.rows[0].total,ultimas_revisiones:last.rows})}catch(e){next(e)}});

module.exports={router,saveProbe};
