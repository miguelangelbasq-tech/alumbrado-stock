#!/bin/bash
# arma la v198: ORIGINAL 197 → ORIGINAL 198 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v198/patch_v198.py fuente/197_2026-12-07_app-EMA_ORIGINAL.html fuente/198_2026-12-07_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/198_2026-12-07_app-EMA_ORIGINAL.html "${1:-index.html}"
