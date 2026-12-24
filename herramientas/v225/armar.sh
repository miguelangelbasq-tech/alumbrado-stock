#!/bin/bash
# arma la v225: ORIGINAL 224 → ORIGINAL 225 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v225/patch_v225.py fuente/224_2026-12-24_app-EMA_ORIGINAL.html fuente/225_2026-12-24_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/225_2026-12-24_app-EMA_ORIGINAL.html "${1:-index.html}"
