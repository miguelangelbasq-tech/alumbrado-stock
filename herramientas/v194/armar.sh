#!/bin/bash
# arma la v194: ORIGINAL 193 → ORIGINAL 194 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v194/patch_v194.py fuente/193_2026-12-06_app-EMA_ORIGINAL.html fuente/194_2026-12-06_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/194_2026-12-06_app-EMA_ORIGINAL.html "${1:-index.html}"
