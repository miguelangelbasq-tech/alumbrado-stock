#!/bin/bash
# arma la v221: ORIGINAL 220 → ORIGINAL 221 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v221/patch_v221.py fuente/220_2026-12-15_app-EMA_ORIGINAL.html fuente/221_2026-12-15_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/221_2026-12-15_app-EMA_ORIGINAL.html "${1:-index.html}"
