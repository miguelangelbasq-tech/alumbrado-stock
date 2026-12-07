#!/bin/bash
# arma la v197: ORIGINAL 196 → ORIGINAL 197 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v197/patch_v197.py fuente/196_2026-12-07_app-EMA_ORIGINAL.html fuente/197_2026-12-07_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/197_2026-12-07_app-EMA_ORIGINAL.html "${1:-index.html}"
