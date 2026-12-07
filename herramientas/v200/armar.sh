#!/bin/bash
# arma la v200: ORIGINAL 199 → ORIGINAL 200 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v200/patch_v200.py fuente/199_2026-12-07_app-EMA_ORIGINAL.html fuente/200_2026-12-07_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/200_2026-12-07_app-EMA_ORIGINAL.html "${1:-index.html}"
