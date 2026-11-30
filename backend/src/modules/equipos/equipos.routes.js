const express = require('express');
const pool = require('../../config/db');
const { authenticate, authorize } = require('../../middlewares/auth');
const { AppError } = require('../../utils/errors');
const { validateEquipo } = require('../../utils/validation');
const { writeAudit } = require('../../utils/audit');
const router = express.Router(); router.use(authenticate);
const SELECT = `SELECT e.id,e.nombre,e.tipo,e.direccion_ip,e.direccion_mac,e.marca,e.modelo,e.numero_serie,e.ubicacion,e.estado,e.red_id,r.nombre AS red_nombre,e.grupo_id,g.nombre AS grupo_nombre,e.fecha_creacion,e.fecha_baja
 FROM equipo e JOIN red r ON r.id=e.red_id JOIN grupo g ON g.id=e.grupo_id`;
function buildFilters(q) {
  const clauses=[]; const values=[];
  const add=(sql,v)=>{values.push(v);clauses.push(sql.replace('?',`$${values.length}`));};
  if(q.nombre) add(`e.nombre ILIKE '%' || ? || '%'`,q.nombre);
  for(const f of ['tipo','estado','red_id','grupo_id']) if(q[f]!==undefined && q[f]!=='') add(`e.${f} = ?`,f.endsWith('_id')?Number(q[f]):q[f]);
  return {where:clauses.length?` WHERE ${clauses.join(' AND ')}`:'',values};
}
router.get('/', async(req,res,next)=>{
  try {
    const pagina=Math.max(1,Number.parseInt(req.query.pagina||'1',10)); const limite=Math.min(100,Math.max(1,Number.parseInt(req.query.limite||'10',10)));
    if(!Number.isInteger(pagina)||!Number.isInteger(limite)) throw new AppError(400,'VALIDACION_FALLIDA','Los parámetros de paginación deben ser enteros positivos.');
    const {where,values}=buildFilters(req.query);
    const count=await pool.query(`SELECT COUNT(*)::int AS total FROM equipo e${where}`,values);
    const rows=await pool.query(`${SELECT}${where} ORDER BY e.id LIMIT $${values.length+1} OFFSET $${values.length+2}`,[...values,limite,(pagina-1)*limite]);
    const total=count.rows[0].total;
    res.json({exito:true,datos:rows.rows,meta:{total,pagina,limite,total_paginas:Math.ceil(total/limite)}});
  }catch(err){next(err);}
});
router.get('/:id',async(req,res,next)=>{
  try { const r=await pool.query(`${SELECT} WHERE e.id=$1`,[req.params.id]); if(!r.rowCount) throw new AppError(404,'RECURSO_NO_ENCONTRADO','No se encontró el equipo solicitado.'); res.json({exito:true,datos:r.rows[0]}); }
  catch(err){next(err);}
});
async function validateRelations(client,d) {
  const red=await client.query('SELECT host(direccion_red) AS direccion_red,prefijo FROM red WHERE id=$1',[d.red_id]);
  if(!red.rowCount) throw new AppError(400,'VALIDACION_FALLIDA','Seleccione una red existente.',[{campo:'red_id',mensaje:'La red seleccionada no existe.'}]);
  const grupo=await client.query('SELECT id FROM grupo WHERE id=$1',[d.grupo_id]);
  if(!grupo.rowCount) throw new AppError(400,'VALIDACION_FALLIDA','Seleccione un grupo existente.',[{campo:'grupo_id',mensaje:'El grupo seleccionado no existe.'}]);
  const inside=await client.query('SELECT $1::inet <<= ($2::text || \'/\' || $3::text)::cidr AS valido',[d.direccion_ip,red.rows[0].direccion_red,red.rows[0].prefijo]);
  if(!inside.rows[0].valido) throw new AppError(409,'IP_FUERA_DE_RED','La dirección IP no pertenece al rango de la red seleccionada.',[{campo:'direccion_ip',mensaje:'Ingrese una IP perteneciente a la subred asignada.'}]);
}
router.post('/',authorize('administrador'),async(req,res,next)=>{
  const client=await pool.connect();
  try {
    const errors=validateEquipo(req.body||{}); if(errors.length) throw new AppError(400,'VALIDACION_FALLIDA','Revise los campos obligatorios y sus formatos.',errors);
    const d=req.body; await client.query('BEGIN'); await validateRelations(client,d);
    const inserted=await client.query(`INSERT INTO equipo(nombre,tipo,direccion_ip,direccion_mac,marca,modelo,numero_serie,ubicacion,estado,red_id,grupo_id,fecha_creacion,fecha_baja)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW(),NULL) RETURNING *`,[d.nombre.trim(),d.tipo,d.direccion_ip,d.direccion_mac||null,d.marca.trim(),d.modelo.trim(),d.numero_serie||null,d.ubicacion.trim(),d.estado,Number(d.red_id),Number(d.grupo_id)]);
    await writeAudit(client,{usuarioId:req.user.id,operacion:'alta',tablaAfectada:'equipo',registroId:inserted.rows[0].id,direccionIp:req.ip,detalles:`Alta de equipo ${inserted.rows[0].nombre}`});
    await client.query('COMMIT'); res.status(201).json({exito:true,mensaje:'Equipo registrado correctamente en el inventario.',datos:inserted.rows[0]});
  }catch(err){await client.query('ROLLBACK');next(err);}finally{client.release();}
});
router.put('/:id',authorize('administrador'),async(req,res,next)=>{
  const client=await pool.connect();
  try {
    const errors=validateEquipo(req.body||{}); if(errors.length) throw new AppError(400,'VALIDACION_FALLIDA','Revise los campos obligatorios y sus formatos.',errors);
    const d=req.body; await client.query('BEGIN'); await validateRelations(client,d);
    const updated=await client.query(`UPDATE equipo SET nombre=$1,tipo=$2,direccion_ip=$3,direccion_mac=$4,marca=$5,modelo=$6,numero_serie=$7,ubicacion=$8,estado=$9,red_id=$10,grupo_id=$11,
      fecha_baja=CASE WHEN $9::varchar='dado_de_baja' THEN COALESCE(fecha_baja,NOW()) ELSE NULL END WHERE id=$12 RETURNING *`,[d.nombre.trim(),d.tipo,d.direccion_ip,d.direccion_mac||null,d.marca.trim(),d.modelo.trim(),d.numero_serie||null,d.ubicacion.trim(),d.estado,Number(d.red_id),Number(d.grupo_id),req.params.id]);
    if(!updated.rowCount) throw new AppError(404,'RECURSO_NO_ENCONTRADO','No se encontró el equipo solicitado.');
    if (['en_mantenimiento','dado_de_baja'].includes(d.estado)) await client.query('UPDATE configuracion_revision SET activa=FALSE,fecha_modificacion=NOW() WHERE equipo_id=$1',[req.params.id]);
    await writeAudit(client,{usuarioId:req.user.id,operacion:'modificacion',tablaAfectada:'equipo',registroId:updated.rows[0].id,direccionIp:req.ip,detalles:`Modificación de equipo ${updated.rows[0].nombre}`});
    await client.query('COMMIT');res.json({exito:true,mensaje:'Equipo actualizado correctamente.',datos:updated.rows[0]});
  }catch(err){await client.query('ROLLBACK');next(err);}finally{client.release();}
});
router.patch('/:id/baja',authorize('administrador'),async(req,res,next)=>{
  const client=await pool.connect();
  try {
    await client.query('BEGIN');
    const r=await client.query(`UPDATE equipo SET estado='dado_de_baja',fecha_baja=NOW() WHERE id=$1 AND estado<>'dado_de_baja' RETURNING id,nombre,estado,fecha_baja`,[req.params.id]);
    if(!r.rowCount) { const exists=await client.query('SELECT id FROM equipo WHERE id=$1',[req.params.id]); if(!exists.rowCount) throw new AppError(404,'RECURSO_NO_ENCONTRADO','No se encontró el equipo solicitado.'); throw new AppError(409,'ESTADO_INVALIDO','El equipo ya se encuentra dado de baja.'); }
    await client.query('UPDATE configuracion_revision SET activa=FALSE,fecha_modificacion=NOW() WHERE equipo_id=$1',[r.rows[0].id]);
    await writeAudit(client,{usuarioId:req.user.id,operacion:'baja_logica',tablaAfectada:'equipo',registroId:r.rows[0].id,direccionIp:req.ip,detalles:`Baja lógica de ${r.rows[0].nombre}`});
    await client.query('COMMIT');res.json({exito:true,mensaje:'El equipo ha sido dado de baja lógicamente y sus revisiones fueron suspendidas.',datos:r.rows[0]});
  }catch(err){await client.query('ROLLBACK');next(err);}finally{client.release();}
});
router.delete('/:id',authorize('administrador'),async(req,res,next)=>{
  const client=await pool.connect();
  try {
    await client.query('BEGIN');
    const r=await client.query('DELETE FROM equipo WHERE id=$1 RETURNING id,nombre',[req.params.id]);
    if(!r.rowCount) throw new AppError(404,'RECURSO_NO_ENCONTRADO','No se encontró el equipo solicitado.');
    await writeAudit(client,{usuarioId:req.user.id,operacion:'eliminacion_fisica',tablaAfectada:'equipo',registroId:r.rows[0].id,direccionIp:req.ip,detalles:`Eliminación física de ${r.rows[0].nombre}`});
    await client.query('COMMIT');res.json({exito:true,mensaje:'Equipo eliminado correctamente.',datos:{id:r.rows[0].id}});
  }catch(err){await client.query('ROLLBACK'); if(err.code==='23503') return next(new AppError(409,'HISTORIAL_EXISTENTE','No se puede eliminar físicamente un equipo que tiene registros relacionados.',[{campo:'id',mensaje:'Utilice la baja lógica para conservar el historial.'}])); next(err);}finally{client.release();}
});
module.exports=router;
