#!/bin/bash
# arma la v220: ORIGINAL 219 → ORIGINAL 220 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v220/patch_v220.py fuente/219_2026-12-15_app-EMA_ORIGINAL.html fuente/220_2026-12-15_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/220_2026-12-15_app-EMA_ORIGINAL.html "${1:-index.html}"
