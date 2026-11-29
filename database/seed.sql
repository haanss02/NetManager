-- Datos semilla NetManager. Las credenciales son solo para laboratorio; cambiarlas antes de cualquier despliegue.
BEGIN;
INSERT INTO rol(id,nombre,descripcion) VALUES
 (1,'administrador','Gestiona inventario, configuración, usuarios y auditoría.'),
 (2,'tecnico','Consulta infraestructura, registra revisiones y atiende problemas asignados.'),
 (3,'responsable','Consulta el estado de la infraestructura y reportes; solo lectura.')
ON CONFLICT (id) DO NOTHING;
INSERT INTO usuario(id,nombre_usuario,nombre_completo,correo_electronico,password_hash,rol_id,activo) VALUES
 (1,'admin','Carlos Mendoza Alva','carlos.mendoza@netmanager.local','$2a$12$cHKQyuZIR1u3MaqYvzj85u4a.zpWA.E0cybxVS6X0YE4lA27RC1B.',1,TRUE),
 (2,'tecnico1','Jorge Quispe Paredes','jorge.quispe@netmanager.local','$2a$12$ifS1ArW9aeK8iqru7NaymuJ1RluL.5PvE/5pzGOvbUWo3AYT9AjFK',2,TRUE),
 (3,'responsable','Mariana Torres Vega','mariana.torres@netmanager.local','$2a$12$Sx5WUR5buPZPHAC1eCUYjelqQgFkWs15/tj6ZV3TwGmf.i9nfdpSC',3,TRUE)
ON CONFLICT (id) DO NOTHING;
INSERT INTO red(id,nombre,direccion_red,prefijo,descripcion) VALUES
 (1,'Red Gestión y Servidores','192.168.10.0',24,'Subred destinada a servidores centrales, almacenamiento y servicios del Data Center'),
 (2,'Red Core y Distribución','192.168.20.0',24,'Subred de infraestructura troncal para switches de distribución y routers de borde'),
 (3,'Red Oficinas Administrativas','192.168.30.0',24,'Subred de estaciones de trabajo, impresoras y equipos administrativos'),
 (4,'Red Operaciones y Soporte','192.168.40.0',24,'Subred del laboratorio de redes y estaciones de técnicos'),
 (5,'Red Wi-Fi Corporativa','192.168.50.0',24,'Subred de puntos de acceso inalámbricos')
ON CONFLICT (id) DO NOTHING;
INSERT INTO grupo(id,nombre,descripcion) VALUES
 (1,'Data Center Principal','Sala de servidores y racks de distribución centralizada'),
 (2,'Oficinas Administrativas','Contabilidad, recursos humanos, finanzas y gerencia'),
 (3,'Laboratorio de Redes','Área de soporte técnico y pruebas de equipamiento'),
 (4,'Edificio Central - Piso 1','Recepción, salas de reuniones y pasillos principales'),
 (5,'Edificio Central - Piso 2','Aulas y laboratorios de cómputo')
ON CONFLICT (id) DO NOTHING;
INSERT INTO equipo(id,nombre,tipo,direccion_ip,marca,modelo,numero_serie,ubicacion,estado,red_id,grupo_id,fecha_creacion) VALUES
 (1,'RTR-CORE-01','router','192.168.20.1','Cisco','ISR 4331','SN-CIS-4331-001','Data Center - Rack A1 - U40','activo',2,1,'2026-01-10T08:00:00Z'),
 (2,'SW-DIST-01','switch','192.168.20.2','Cisco','Catalyst 9300','SN-CIS-9300-002','Data Center - Rack A2 - U38','activo',2,1,'2026-01-10T08:30:00Z'),
 (3,'SRV-MONITOR-01','servidor','192.168.10.10','Dell','PowerEdge R740','SN-DEL-R740-003','Data Center - Rack B1 - U20','activo',1,1,'2026-01-12T09:00:00Z'),
 (4,'AP-WIFI-PISO1','punto_acceso_wifi','192.168.50.11','Ubiquiti','UniFi 6 Pro','SN-UBNT-U6P-004','Edificio Central - Techo Hall Piso 1','activo',5,4,'2026-02-01T10:00:00Z'),
 (5,'SW-ACC-ADM-01','switch','192.168.30.2','HP Aruba','Aruba 2930F','SN-HPE-2930-005','Oficinas Administrativas - Rack C1 - U12','en_mantenimiento',3,2,'2026-02-15T11:00:00Z')
ON CONFLICT (id) DO NOTHING;
SELECT setval(pg_get_serial_sequence('rol','id'), GREATEST((SELECT COALESCE(MAX(id),1) FROM rol),1));
SELECT setval(pg_get_serial_sequence('usuario','id'), GREATEST((SELECT COALESCE(MAX(id),1) FROM usuario),1));
SELECT setval(pg_get_serial_sequence('red','id'), GREATEST((SELECT COALESCE(MAX(id),1) FROM red),1));
SELECT setval(pg_get_serial_sequence('grupo','id'), GREATEST((SELECT COALESCE(MAX(id),1) FROM grupo),1));
SELECT setval(pg_get_serial_sequence('equipo','id'), GREATEST((SELECT COALESCE(MAX(id),1) FROM equipo),1));
COMMIT;
