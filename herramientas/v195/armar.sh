#!/bin/bash
# arma la v195: ORIGINAL 194 → ORIGINAL 195 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v195/patch_v195.py fuente/194_2026-12-06_app-EMA_ORIGINAL.html fuente/195_2026-12-07_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/195_2026-12-07_app-EMA_ORIGINAL.html "${1:-index.html}"
