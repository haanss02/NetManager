const TIPOS = ["router", "switch", "firewall", "servidor", "servidor_fisico", "servidor_virtual", "pc_escritorio", "laptop", "impresora", "punto_acceso_wifi", "camara_ip", "nvr"];
const ESTADOS = ['activo','inactivo','en_mantenimiento','dado_de_baja'];
const REQUIRED = ['nombre','tipo','direccion_ip','marca','modelo','ubicacion','estado','red_id','grupo_id'];
function isIPv4(value) {
  if (typeof value !== 'string') return false;
  const p = value.split('.');
  return p.length === 4 && p.every(x => /^\d{1,3}$/.test(x) && Number(x) >= 0 && Number(x) <= 255);
}
function validateEquipo(data) {
  const errors = [];
  for (const f of REQUIRED) if (data[f] === undefined || data[f] === null || data[f] === '') errors.push({ campo:f, mensaje:`El campo ${f} es obligatorio.` });
  if (data.nombre && (typeof data.nombre !== 'string' || data.nombre.trim().length > 100)) errors.push({ campo:'nombre', mensaje:'Ingrese un nombre de hasta 100 caracteres.' });
  if (data.tipo && !TIPOS.includes(data.tipo)) errors.push({ campo:'tipo', mensaje:'Seleccione un tipo de dispositivo válido.' });
  if (data.direccion_mac !== undefined && data.direccion_mac !== null && data.direccion_mac !== '' && (typeof data.direccion_mac !== 'string' || !/^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/.test(data.direccion_mac))) errors.push({ campo:'direccion_mac', mensaje:'Ingrese una dirección MAC válida (AA:BB:CC:DD:EE:FF).' });
  if (data.direccion_ip && !isIPv4(data.direccion_ip)) errors.push({ campo:'direccion_ip', mensaje:'Ingrese una dirección IPv4 válida.' });
  for (const f of ['marca','modelo','ubicacion']) if (data[f] && (typeof data[f] !== 'string' || data[f].trim().length > 160)) errors.push({ campo:f, mensaje:`Ingrese un valor válido para ${f} (máximo 160 caracteres).` });
  if (data.estado && !ESTADOS.includes(data.estado)) errors.push({ campo:'estado', mensaje:'Seleccione un estado permitido.' });
  for (const f of ['red_id','grupo_id']) if (data[f] !== undefined && (!Number.isInteger(Number(data[f])) || Number(data[f]) <= 0)) errors.push({ campo:f, mensaje:`${f} debe ser un identificador entero positivo.` });
  if (data.numero_serie !== undefined && data.numero_serie !== null && (typeof data.numero_serie !== 'string' || data.numero_serie.length > 100)) errors.push({ campo:'numero_serie', mensaje:'El número de serie debe tener como máximo 100 caracteres.' });
  return errors;
}
module.exports = { TIPOS, ESTADOS, isIPv4, validateEquipo };
