#!/bin/bash
# arma la v196: ORIGINAL 195 → ORIGINAL 196 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v196/patch_v196.py fuente/195_2026-12-07_app-EMA_ORIGINAL.html fuente/196_2026-12-07_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/196_2026-12-07_app-EMA_ORIGINAL.html "${1:-index.html}"
