class AppError extends Error {
  constructor(status, codigo, mensaje, errores = []) {
    super(mensaje); this.status = status; this.codigo = codigo; this.errores = errores;
  }
}
function fail(status, codigo, mensaje, campo, detalle) {
  throw new AppError(status, codigo, mensaje, campo ? [{ campo, mensaje: detalle || mensaje }] : []);
}
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.code === '23505') {
    // La unicidad aplica a varias entidades (equipos, redes, grupos, usuarios,
    // puertos, etc.); no atribuir todos los conflictos al inventario de equipos.
    const constraint = String(err.constraint || '').toLowerCase();
    const campo = constraint.includes('nombre_usuario') ? 'nombre_usuario'
      : constraint.includes('correo') ? 'correo_electronico'
      : constraint.includes('direccion_red') ? 'direccion_red'
      : constraint.includes('numero_serie') || constraint.includes('serie') ? 'numero_serie'
      : constraint.includes('direccion_ip') ? 'direccion_ip'
      : constraint.includes('nombre') ? 'nombre' : 'dato';
    const mensaje = campo === 'dato'
      ? 'Uno de los datos ya está registrado y debe ser único.'
      : `El valor de ${campo} ya está registrado y debe ser único.`;
    return res.status(409).json({ exito:false, codigo:'CONFLICTO_UNICIDAD', mensaje, errores:[{ campo, mensaje }], fecha_hora:new Date().toISOString() });
  }
  if (err.code === '23503') return res.status(409).json({ exito:false, codigo:'INTEGRIDAD_REFERENCIAL', mensaje:'No se puede completar la operación porque existen registros relacionados.', errores:[], fecha_hora:new Date().toISOString() });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  return res.status(status).json({ exito:false, codigo:err.codigo || 'ERROR_INTERNO', mensaje:status >= 500 ? 'Ocurrió un error interno. Intente nuevamente o contacte al Administrador.' : err.message, errores:err.errores || [], fecha_hora:new Date().toISOString() });
}
module.exports = { AppError, fail, errorHandler };
