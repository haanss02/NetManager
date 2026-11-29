-- NetManager: ampliar tipos de equipos y añadir dirección MAC.
-- Ejecutar UNA VEZ sobre una base existente (proyecto_db).
BEGIN;
ALTER TABLE equipo DROP CONSTRAINT IF EXISTS equipo_tipo_check;
ALTER TABLE equipo ADD CONSTRAINT equipo_tipo_check CHECK (tipo IN (
  'router','switch','firewall','servidor','servidor_fisico','servidor_virtual',
  'pc_escritorio','laptop','impresora','punto_acceso_wifi','camara_ip','nvr'
));
ALTER TABLE equipo ADD COLUMN IF NOT EXISTS direccion_mac VARCHAR(17);
ALTER TABLE equipo DROP CONSTRAINT IF EXISTS equipo_direccion_mac_check;
ALTER TABLE equipo ADD CONSTRAINT equipo_direccion_mac_check
  CHECK (direccion_mac IS NULL OR direccion_mac ~* '^([0-9a-f]{2}:){5}[0-9a-f]{2}$');
COMMIT;
