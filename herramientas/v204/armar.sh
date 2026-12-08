#!/bin/bash
# arma la v204: ORIGINAL 203 → ORIGINAL 204 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v204/patch_v204.py fuente/203_2026-12-08_app-EMA_ORIGINAL.html fuente/204_2026-12-08_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/204_2026-12-08_app-EMA_ORIGINAL.html "${1:-index.html}"
