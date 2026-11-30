const express = require('express');
const crypto = require('node:crypto');
const pool = require('../../config/db');
const { loadEnv } = require('../../config/env');
const { AppError } = require('../../utils/errors');

const router = express.Router();
const env = loadEnv();

function authenticateAgent(req, res, next) {
  const supplied = req.get('x-netmanager-agent-key') || '';
  const expected = env.agentApiKey || '';
  if (!expected || supplied.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    return next(new AppError(401, 'AGENTE_NO_AUTORIZADO', 'Agente no autorizado.'));
  }
  next();
}
router.use(authenticateAgent);

// Devuelve únicamente equipos activos con monitoreo habilitado y cuyo intervalo venció.
router.get('/targets', async (req, res, next) => {
  try {
    const r = await pool.query(`
      SELECT e.id, e.nombre, host(e.direccion_ip) AS direccion_ip,
             cr.frecuencia_minutos, cr.fallos_consecutivos_aviso
      FROM configuracion_revision cr
      JOIN equipo e ON e.id = cr.equipo_id
      WHERE cr.activa = TRUE AND e.estado = 'activo'
        AND (NOT EXISTS (
          SELECT 1 FROM resultado_revision rr
          WHERE rr.equipo_id = e.id AND rr.origen = 'automatico'
        ) OR (
          SELECT MAX(rr.fecha_hora) FROM resultado_revision rr
          WHERE rr.equipo_id = e.id AND rr.origen = 'automatico'
        ) <= NOW() - make_interval(mins => cr.frecuencia_minutos))
      ORDER BY e.id LIMIT 50
    `);
    res.json({ exito: true, datos: r.rows });
  } catch (e) { next(e); }
});

// Recibe resultados obtenidos desde la red local donde se ejecuta el agente.
router.post('/results', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const items = req.body?.resultados;
    if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
      throw new AppError(400, 'LOTE_INVALIDO', 'Envíe entre 1 y 50 resultados.');
    }
    await client.query('BEGIN');
    let guardados = 0;
    for (const item of items) {
      const equipoId = Number(item.equipo_id);
      if (!Number.isSafeInteger(equipoId) || equipoId <= 0 ||
          typeof item.respondio !== 'boolean' ||
          (item.respondio && (!Number.isFinite(Number(item.tiempo_respuesta_ms)) || Number(item.tiempo_respuesta_ms) < 0))) {
        throw new AppError(400, 'RESULTADO_INVALIDO', 'Uno de los resultados contiene datos inválidos.');
      }
      const cfg = await client.query(`
        SELECT cr.fallos_consecutivos_aviso
        FROM configuracion_revision cr JOIN equipo e ON e.id=cr.equipo_id
        WHERE cr.equipo_id=$1 AND cr.activa=TRUE AND e.estado='activo'
      `, [equipoId]);
      if (!cfg.rowCount) continue;
      await client.query(`
        INSERT INTO resultado_revision
          (equipo_id, respondio, tiempo_respuesta_ms, origen, usuario_id, observacion)
        VALUES ($1,$2,$3,'automatico',NULL,$4)
      `, [equipoId, item.respondio, item.respondio ? Number(item.tiempo_respuesta_ms) : null,
          item.respondio ? 'Respuesta ICMP recibida desde el agente local.' : 'Sin respuesta ICMP desde el agente local.']);
      guardados++;
      if (!item.respondio) {
        const n = await client.query(`
          SELECT COUNT(*)::int AS total FROM (
            SELECT respondio FROM resultado_revision
            WHERE equipo_id=$1 AND origen='automatico'
            ORDER BY fecha_hora DESC LIMIT $2
          ) recientes WHERE respondio=FALSE
        `, [equipoId, cfg.rows[0].fallos_consecutivos_aviso]);
        if (n.rows[0].total === cfg.rows[0].fallos_consecutivos_aviso) {
          await client.query(`
            INSERT INTO aviso(equipo_id,motivo,estado)
            SELECT $1,$2,'nuevo'
            WHERE NOT EXISTS (SELECT 1 FROM aviso WHERE equipo_id=$1 AND estado IN ('nuevo','reconocido'))
          `, [equipoId, `${n.rows[0].total} fallos consecutivos sin respuesta desde el agente local. Se requiere revisión técnica.`]);
        }
      } else {
        await client.query(`
          UPDATE aviso
          SET estado='resuelto', fecha_gestion=NOW()
          WHERE equipo_id=$1
            AND estado IN ('nuevo','reconocido')
            AND motivo LIKE '%fallos consecutivos sin respuesta desde el agente local%'
        `, [equipoId]);
      }
    }
    await client.query('COMMIT');
    res.json({ exito: true, datos: { guardados } });
  } catch (e) {
    await client.query('ROLLBACK');
    next(e);
  } finally { client.release(); }
});

module.exports = router;
