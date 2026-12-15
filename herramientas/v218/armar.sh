#!/bin/bash
# arma la v218: ORIGINAL 217 → ORIGINAL 218 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v218/patch_v218.py fuente/217_2026-12-15_app-EMA_ORIGINAL.html fuente/218_2026-12-15_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/218_2026-12-15_app-EMA_ORIGINAL.html "${1:-index.html}"
