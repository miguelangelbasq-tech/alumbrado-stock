#!/bin/bash
# arma la v207: ORIGINAL 206 → ORIGINAL 207 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v207/patch_v207.py fuente/206_2026-12-09_app-EMA_ORIGINAL.html fuente/207_2026-12-09_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/207_2026-12-09_app-EMA_ORIGINAL.html "${1:-index.html}"
