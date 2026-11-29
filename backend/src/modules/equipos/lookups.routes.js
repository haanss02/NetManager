const express=require('express');
const pool=require('../../config/db');
const {authenticate}=require('../../middlewares/auth');
const router=express.Router();router.use(authenticate);
router.get('/redes',async(req,res,next)=>{try{const r=await pool.query('SELECT id,nombre,direccion_red::text AS direccion_red,prefijo,descripcion FROM red ORDER BY nombre');res.json({exito:true,datos:r.rows});}catch(e){next(e);}});
router.get('/grupos',async(req,res,next)=>{try{const r=await pool.query('SELECT id,nombre,descripcion FROM grupo ORDER BY nombre');res.json({exito:true,datos:r.rows});}catch(e){next(e);}});
// Catálogos para formularios: el frontend muestra nombres y conserva los IDs internamente.
router.get('/lookups/equipos',async(req,res,next)=>{try{const r=await pool.query("SELECT id,nombre,host(direccion_ip) AS direccion_ip,tipo FROM equipo WHERE estado <> 'dado_de_baja' ORDER BY nombre");res.json({exito:true,datos:r.rows});}catch(e){next(e);}});
router.get('/lookups/tecnicos',async(req,res,next)=>{try{const r=await pool.query("SELECT u.id,u.nombre_completo,u.nombre_usuario FROM usuario u JOIN rol r ON r.id=u.rol_id WHERE r.nombre='tecnico' AND u.activo=TRUE ORDER BY u.nombre_completo");res.json({exito:true,datos:r.rows});}catch(e){next(e);}});
router.get('/lookups/puertos',async(req,res,next)=>{try{const r=await pool.query("SELECT p.id,p.nombre,p.tipo_interfaz,e.nombre AS equipo_nombre FROM puerto p JOIN equipo e ON e.id=p.equipo_id WHERE p.estado='activo' AND e.estado='activo' ORDER BY e.nombre,p.nombre");res.json({exito:true,datos:r.rows});}catch(e){next(e);}});
module.exports=router;
