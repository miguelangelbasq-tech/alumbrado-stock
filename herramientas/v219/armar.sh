#!/bin/bash
# arma la v219: ORIGINAL 218 → ORIGINAL 219 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v219/patch_v219.py fuente/218_2026-12-15_app-EMA_ORIGINAL.html fuente/219_2026-12-15_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/219_2026-12-15_app-EMA_ORIGINAL.html "${1:-index.html}"
