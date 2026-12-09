#!/bin/bash
# arma la v208: ORIGINAL 207 → ORIGINAL 208 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v208/patch_v208.py fuente/207_2026-12-09_app-EMA_ORIGINAL.html fuente/208_2026-12-09_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/208_2026-12-09_app-EMA_ORIGINAL.html "${1:-index.html}"
