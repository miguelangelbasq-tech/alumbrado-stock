#!/bin/bash
# arma la v205: ORIGINAL 204 → ORIGINAL 205 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v205/patch_v205.py fuente/204_2026-12-08_app-EMA_ORIGINAL.html fuente/205_2026-12-08_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/205_2026-12-08_app-EMA_ORIGINAL.html "${1:-index.html}"
