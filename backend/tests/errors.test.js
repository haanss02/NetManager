const test = require('node:test');
const assert = require('node:assert/strict');
const { errorHandler } = require('../src/utils/errors');

function invokeError(err) {
  const res = {
    statusCode: 200,
    body: null,
    headersSent: false,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  errorHandler(err, {}, res, () => {});
  return res;
}

test('23505: informa conflicto de unicidad sin atribuirlo siempre a equipos', () => {
  const res = invokeError({ code: '23505', constraint: 'grupo_nombre_key' });
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.codigo, 'CONFLICTO_UNICIDAD');
  assert.match(res.body.mensaje, /nombre/);
  assert.doesNotMatch(res.body.mensaje, /equipo/i);
});

test('23505: identifica correo electrónico duplicado', () => {
  const res = invokeError({ code: '23505', constraint: 'usuario_correo_electronico_key' });
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.errores[0].campo, 'correo_electronico');
});

test('23503: devuelve conflicto de integridad referencial', () => {
  const res = invokeError({ code: '23503' });
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.codigo, 'INTEGRIDAD_REFERENCIAL');
});
