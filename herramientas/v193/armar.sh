#!/bin/bash
# arma la v193: ORIGINAL 192 → ORIGINAL 193 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v193/patch_v193.py fuente/192_2026-12-06_app-EMA_ORIGINAL.html fuente/193_2026-12-06_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/193_2026-12-06_app-EMA_ORIGINAL.html "${1:-index.html}"
