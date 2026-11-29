#!/usr/bin/env python3
"""Agente local NetManager: sondea equipos configurados y reporta a AWS."""
import json
import os
import platform
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
CONFIG_FILE = BASE_DIR / 'agent-config.json'


def load_config():
    if not CONFIG_FILE.exists():
        raise SystemExit('Falta agent-config.json. Copie agent-config.example.json y complete la URL y la clave.')
    cfg = json.loads(CONFIG_FILE.read_text(encoding='utf-8'))
    for key in ('api_url', 'agent_api_key'):
        if not cfg.get(key) or 'CAMBIAR' in cfg[key] or 'GENERAR' in cfg[key]:
            raise SystemExit(f'Configure {key} en agent-config.json.')
    cfg['api_url'] = cfg['api_url'].rstrip('/')
    return cfg


def request(cfg, path, payload=None):
    data = None if payload is None else json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(
        cfg['api_url'] + path, data=data,
        headers={'X-NetManager-Agent-Key': cfg['agent_api_key'],
                 'Content-Type': 'application/json'},
        method='GET' if payload is None else 'POST')
    with urllib.request.urlopen(req, timeout=15) as response:
        return json.loads(response.read().decode('utf-8'))


def ping(address, timeout_ms=1800):
    is_windows = platform.system().lower() == 'windows'
    command = ['ping', '-n', '1', '-w', str(timeout_ms), address] if is_windows else ['ping', '-c', '1', '-W', '2', address]
    started = time.monotonic()
    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=4, check=False)
        if result.returncode == 0:
            import re
            match = re.search(r'(?:time|tiempo)[=<]\s*([\d.]+)', result.stdout, re.I)
            elapsed = float(match.group(1)) if match else (time.monotonic() - started) * 1000
            return True, round(elapsed, 2)
    except (OSError, subprocess.TimeoutExpired):
        pass
    return False, None


def main():
    cfg = load_config()
    interval = max(15, int(cfg.get('poll_seconds', 30)))
    print('Agente NetManager iniciado. Ctrl+C para detener.')
    while True:
        try:
            targets = request(cfg, '/targets').get('datos', [])
            results = []
            for target in targets:
                ok, ms = ping(target['direccion_ip'])
                results.append({'equipo_id': target['id'], 'respondio': ok, 'tiempo_respuesta_ms': ms})
                print(f"{target['nombre']} ({target['direccion_ip']}): {'OK ' + str(ms) + ' ms' if ok else 'SIN RESPUESTA'}")
            if results:
                saved = request(cfg, '/results', {'resultados': results})
                print(f"Resultados enviados a NetManager: {saved.get('datos', {}).get('guardados', 0)}")
            else:
                print('No hay equipos con monitoreo activo pendiente.')
        except urllib.error.HTTPError as exc:
            print(f'Error HTTP {exc.code}: {exc.read().decode("utf-8", errors="replace")[:300]}')
        except Exception as exc:
            print(f'No se pudo contactar con NetManager: {exc}')
        time.sleep(interval)


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print('\nAgente detenido.')
