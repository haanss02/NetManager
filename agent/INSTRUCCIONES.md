# Agente local NetManager (Windows)

El agente se ejecuta en una laptop conectada a la red Wi-Fi de Tecsup. Consulta al backend alojado en AWS mediante HTTPS, realiza ping desde la laptop y envía los resultados. No requiere abrir puertos entrantes en la red local.

## Requisitos
- Python 3.10 o superior.
- Acceso HTTPS saliente desde la laptop al servidor AWS.
- Conectividad IP desde el Wi-Fi hacia las direcciones que se desean monitorear.
- Autorización de Tecsup para realizar las pruebas ICMP.

## Configuración
1. Copie `agent-config.example.json` como `agent-config.json`.
2. Configure `api_url` con la URL pública terminada en `/api/agent`.
3. Configure `agent_api_key` con el mismo secreto `AGENT_API_KEY` del backend.
4. No comparta `agent-config.json` ni lo suba a GitHub.
5. En NetManager, registre los equipos y cree una configuración de revisión para cada equipo que quiera monitorear.

## Ejecución en PowerShell
```powershell
cd agent
py -3 netmanager_agent.py
```

El agente consulta los objetivos vencidos, hace un ping por equipo y envía los resultados. El backend guarda los resultados como automáticos y aplica el umbral de avisos configurado. Si la laptop se apaga, suspende o pierde Wi-Fi, no habrá nuevos sondeos desde ese agente.

## Límites de la primera versión
- Monitorea equipos registrados y con revisión activa; no realiza descubrimiento masivo ni escaneo automático de rangos completos.
- Registrar una red en el inventario no garantiza que el Wi-Fi tenga ruta hacia ella.
- La red Wi-Fi puede bloquear ICMP, aplicar aislamiento de clientes o impedir el acceso a otras VLAN. En ese caso se necesita una ruta autorizada, una VLAN de gestión o una VPN aprobada por Tecsup.
- Un ping fallido significa «sin respuesta ICMP», no necesariamente que el dispositivo esté apagado.
- Para disponibilidad continua, la laptop debe permanecer encendida y conectada. A futuro conviene instalar el agente en una máquina dedicada siempre encendida.
