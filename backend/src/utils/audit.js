async function writeAudit(client, { usuarioId = null, operacion, tablaAfectada, registroId = null, resultado = 'exitoso', direccionIp = null, detalles = null }) {
  await client.query(
    `INSERT INTO auditoria (fecha_hora, usuario_id, operacion, tabla_afectada, registro_afectado_id, resultado, direccion_ip, detalles)
     VALUES (NOW(), $1, $2, $3, $4, $5, $6, $7)`,
    [usuarioId, operacion, tablaAfectada, registroId, resultado, direccionIp, detalles]
  );
}
module.exports = { writeAudit };
