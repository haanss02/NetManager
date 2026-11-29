const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { loadEnv } = require('../config/env');
const { AppError } = require('../utils/errors');
const env = loadEnv();
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) throw new AppError(401,'NO_AUTENTICADO','Debe iniciar sesión para acceder a este recurso.');
    let payload;
    try { payload = jwt.verify(header.slice(7), env.jwtSecret); }
    catch { throw new AppError(401,'TOKEN_INVALIDO','La sesión no es válida o ha expirado. Inicie sesión nuevamente.'); }
    const revoked = await pool.query('SELECT 1 FROM sesion_revocada WHERE jti = $1 AND expira_en > NOW()', [payload.jti]);
    if (revoked.rowCount) throw new AppError(401,'SESION_REVOCADA','La sesión fue cerrada. Inicie sesión nuevamente.');
    const user = await pool.query(`SELECT u.id, u.nombre_usuario, u.nombre_completo, u.correo_electronico, u.rol_id, r.nombre AS rol_nombre, u.activo
      FROM usuario u JOIN rol r ON r.id = u.rol_id WHERE u.id = $1`, [payload.sub]);
    if (!user.rowCount || !user.rows[0].activo) throw new AppError(401,'USUARIO_INACTIVO','La cuenta no está disponible.');
    req.user = user.rows[0]; req.tokenPayload = payload; next();
  } catch (err) { next(err); }
}
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.rol_nombre)) return next(new AppError(403,'ACCESO_DENEGADO','No tiene permisos para realizar esta operación.'));
    next();
  };
}
module.exports = { authenticate, authorize };
