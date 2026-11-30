-- NetManager | PostgreSQL 17 | Modelo lógico del Laboratorio 13 + tabla técnica de revocación JWT
BEGIN;
CREATE TABLE IF NOT EXISTS rol (
 id BIGSERIAL PRIMARY KEY, nombre VARCHAR(30) NOT NULL UNIQUE CHECK(nombre IN ('administrador','tecnico','responsable')),
 descripcion TEXT NOT NULL, fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS usuario (
 id BIGSERIAL PRIMARY KEY, nombre_usuario VARCHAR(50) NOT NULL UNIQUE CHECK(nombre_usuario ~ '^[a-z0-9_]+$'),
 nombre_completo VARCHAR(160) NOT NULL, correo_electronico VARCHAR(254) NOT NULL UNIQUE,
 password_hash VARCHAR(100) NOT NULL, rol_id BIGINT NOT NULL REFERENCES rol(id) ON DELETE RESTRICT,
 activo BOOLEAN NOT NULL DEFAULT TRUE, intentos_fallidos SMALLINT NOT NULL DEFAULT 0 CHECK(intentos_fallidos BETWEEN 0 AND 5),
 bloqueado_hasta TIMESTAMPTZ, ultimo_acceso TIMESTAMPTZ, fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS red (
 id BIGSERIAL PRIMARY KEY, nombre VARCHAR(120) NOT NULL UNIQUE, direccion_red INET NOT NULL UNIQUE,
 prefijo SMALLINT NOT NULL CHECK(prefijo BETWEEN 8 AND 30), descripcion TEXT, fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CHECK (family(direccion_red)=4)
);
CREATE TABLE IF NOT EXISTS grupo (
 id BIGSERIAL PRIMARY KEY, nombre VARCHAR(120) NOT NULL UNIQUE, descripcion TEXT, fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS equipo (
 id BIGSERIAL PRIMARY KEY, nombre VARCHAR(100) NOT NULL UNIQUE,
 tipo VARCHAR(30) NOT NULL CHECK(tipo IN ('router','switch','firewall','servidor','servidor_fisico','servidor_virtual','pc_escritorio','laptop','impresora','punto_acceso_wifi','camara_ip','nvr')),
 direccion_ip INET NOT NULL CHECK(family(direccion_ip)=4), direccion_mac VARCHAR(17) CHECK(direccion_mac IS NULL OR direccion_mac ~* '^([0-9a-f]{2}:){5}[0-9a-f]{2}$'), marca VARCHAR(160) NOT NULL, modelo VARCHAR(160) NOT NULL,
 numero_serie VARCHAR(100), ubicacion VARCHAR(200) NOT NULL,
 estado VARCHAR(30) NOT NULL CHECK(estado IN ('activo','inactivo','en_mantenimiento','dado_de_baja')),
 red_id BIGINT NOT NULL REFERENCES red(id) ON DELETE RESTRICT,
 grupo_id BIGINT NOT NULL REFERENCES grupo(id) ON DELETE RESTRICT,
 fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(), fecha_baja TIMESTAMPTZ,
 CHECK((estado='dado_de_baja' AND fecha_baja IS NOT NULL) OR (estado<>'dado_de_baja' AND fecha_baja IS NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_equipo_ip_activa ON equipo(direccion_ip) WHERE estado <> 'dado_de_baja';
CREATE UNIQUE INDEX IF NOT EXISTS idx_equipo_serie_activa ON equipo(numero_serie) WHERE numero_serie IS NOT NULL AND estado <> 'dado_de_baja';
CREATE INDEX IF NOT EXISTS idx_equipo_filtros ON equipo(tipo,estado,red_id,grupo_id);
CREATE TABLE IF NOT EXISTS puerto (
 id BIGSERIAL PRIMARY KEY, equipo_id BIGINT NOT NULL REFERENCES equipo(id) ON DELETE RESTRICT,
 nombre VARCHAR(100) NOT NULL, tipo_interfaz VARCHAR(30) NOT NULL CHECK(tipo_interfaz IN ('fast_ethernet','gigabit_ethernet','fibra_optica','inalambrica')),
 estado VARCHAR(20) NOT NULL CHECK(estado IN ('activo','inactivo','deshabilitado')), fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(equipo_id,nombre)
);
CREATE TABLE IF NOT EXISTS conexion (
 id BIGSERIAL PRIMARY KEY, puerto_origen_id BIGINT NOT NULL REFERENCES puerto(id) ON DELETE RESTRICT,
 puerto_destino_id BIGINT NOT NULL REFERENCES puerto(id) ON DELETE RESTRICT,
 tipo_medio VARCHAR(20) NOT NULL CHECK(tipo_medio IN ('cobre','fibra','inalambrico')),
 estado VARCHAR(20) NOT NULL CHECK(estado IN ('activa','inactiva')), fecha_conexion TIMESTAMPTZ NOT NULL DEFAULT NOW(), fecha_desconexion TIMESTAMPTZ,
 CHECK(puerto_origen_id<>puerto_destino_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_conexion_origen_activa ON conexion(puerto_origen_id) WHERE estado='activa';
CREATE UNIQUE INDEX IF NOT EXISTS idx_conexion_destino_activa ON conexion(puerto_destino_id) WHERE estado='activa';
CREATE TABLE IF NOT EXISTS configuracion_revision (
 id BIGSERIAL PRIMARY KEY, equipo_id BIGINT NOT NULL UNIQUE REFERENCES equipo(id) ON DELETE RESTRICT,
 frecuencia_minutos INTEGER NOT NULL CHECK(frecuencia_minutos BETWEEN 1 AND 1440), metodo VARCHAR(20) NOT NULL DEFAULT 'ping' CHECK(metodo='ping'),
 fallos_consecutivos_aviso SMALLINT NOT NULL DEFAULT 3 CHECK(fallos_consecutivos_aviso BETWEEN 1 AND 10),
 activa BOOLEAN NOT NULL DEFAULT TRUE, fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(), fecha_modificacion TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS resultado_revision (
 id BIGSERIAL PRIMARY KEY, equipo_id BIGINT NOT NULL REFERENCES equipo(id) ON DELETE RESTRICT,
 fecha_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(), respondio BOOLEAN NOT NULL, tiempo_respuesta_ms NUMERIC(10,2),
 origen VARCHAR(15) NOT NULL CHECK(origen IN ('automatico','manual')), usuario_id BIGINT REFERENCES usuario(id) ON DELETE RESTRICT,
 observacion TEXT, CHECK((respondio=TRUE AND tiempo_respuesta_ms IS NOT NULL) OR (respondio=FALSE AND tiempo_respuesta_ms IS NULL)),
 CHECK((origen='manual' AND usuario_id IS NOT NULL) OR (origen='automatico' AND usuario_id IS NULL))
);
CREATE TABLE IF NOT EXISTS aviso (
 id BIGSERIAL PRIMARY KEY, equipo_id BIGINT NOT NULL REFERENCES equipo(id) ON DELETE RESTRICT,
 fecha_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(), motivo TEXT NOT NULL,
 estado VARCHAR(30) NOT NULL CHECK(estado IN ('nuevo','reconocido','resuelto','convertido_en_problema','descartado')),
 comentario_descarte TEXT, usuario_gestion_id BIGINT REFERENCES usuario(id) ON DELETE RESTRICT, fecha_gestion TIMESTAMPTZ,
 CHECK(estado<>'descartado' OR NULLIF(BTRIM(comentario_descarte),'') IS NOT NULL)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_aviso_abierto_equipo ON aviso(equipo_id) WHERE estado IN ('nuevo','reconocido');
CREATE TABLE IF NOT EXISTS problema (
 id BIGSERIAL PRIMARY KEY, equipo_id BIGINT NOT NULL REFERENCES equipo(id) ON DELETE RESTRICT,
 descripcion TEXT NOT NULL, prioridad VARCHAR(15) NOT NULL CHECK(prioridad IN ('baja','media','alta','critica')),
 estado VARCHAR(20) NOT NULL CHECK(estado IN ('abierto','asignado','en_reparacion','resuelto','cerrado')),
 origen VARCHAR(15) NOT NULL CHECK(origen IN ('manual','aviso')), aviso_id BIGINT UNIQUE REFERENCES aviso(id) ON DELETE RESTRICT,
 usuario_registro_id BIGINT NOT NULL REFERENCES usuario(id) ON DELETE RESTRICT,
 tecnico_asignado_id BIGINT REFERENCES usuario(id) ON DELETE RESTRICT, motivo_reapertura TEXT,
 fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(), fecha_cierre TIMESTAMPTZ,
 CHECK((origen='manual' AND aviso_id IS NULL) OR (origen='aviso' AND aviso_id IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS reparacion (
 id BIGSERIAL PRIMARY KEY, problema_id BIGINT NOT NULL REFERENCES problema(id) ON DELETE RESTRICT,
 tecnico_id BIGINT NOT NULL REFERENCES usuario(id) ON DELETE RESTRICT, fecha_hora_inicio TIMESTAMPTZ NOT NULL,
 fecha_hora_fin TIMESTAMPTZ NOT NULL CHECK(fecha_hora_fin>=fecha_hora_inicio), acciones_realizadas TEXT NOT NULL CHECK(BTRIM(acciones_realizadas)<>''),
 solucionado BOOLEAN NOT NULL, fecha_registro TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS auditoria (
 id BIGSERIAL PRIMARY KEY, fecha_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(), usuario_id BIGINT REFERENCES usuario(id) ON DELETE SET NULL,
 nombre_usuario VARCHAR(50), operacion VARCHAR(60) NOT NULL, tabla_afectada VARCHAR(60), registro_afectado_id BIGINT,
 resultado VARCHAR(15) NOT NULL CHECK(resultado IN ('exitoso','fallido')), direccion_ip INET, detalles TEXT
);
CREATE INDEX IF NOT EXISTS idx_auditoria_fecha ON auditoria(fecha_hora DESC);
CREATE INDEX IF NOT EXISTS idx_auditoria_usuario_operacion ON auditoria(usuario_id,operacion);
-- Tabla técnica adicional: permite invalidar JWT en logout sin alterar las 13 entidades del modelo funcional.
CREATE TABLE IF NOT EXISTS sesion_revocada (
 jti UUID PRIMARY KEY, usuario_id BIGINT NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
 expira_en TIMESTAMPTZ NOT NULL, revocada_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sesion_revocada_expira ON sesion_revocada(expira_en);
CREATE OR REPLACE FUNCTION impedir_mutacion_auditoria() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'La bitácora de auditoría es inmutable'; END; $$;
DROP TRIGGER IF EXISTS trg_auditoria_inmutable ON auditoria;
CREATE TRIGGER trg_auditoria_inmutable BEFORE UPDATE OR DELETE ON auditoria FOR EACH ROW EXECUTE FUNCTION impedir_mutacion_auditoria();
COMMIT;
