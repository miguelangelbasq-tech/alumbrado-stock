#!/bin/bash
# arma la v213: ORIGINAL 212 → ORIGINAL 213 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v213/patch_v213.py fuente/212_2026-12-10_app-EMA_ORIGINAL.html fuente/213_2026-12-10_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/213_2026-12-10_app-EMA_ORIGINAL.html "${1:-index.html}"
