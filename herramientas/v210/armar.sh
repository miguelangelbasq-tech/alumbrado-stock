#!/bin/bash
# arma la v210: ORIGINAL 209 → ORIGINAL 210 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v210/patch_v210.py fuente/209_2026-12-09_app-EMA_ORIGINAL.html fuente/210_2026-12-09_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/210_2026-12-09_app-EMA_ORIGINAL.html "${1:-index.html}"
