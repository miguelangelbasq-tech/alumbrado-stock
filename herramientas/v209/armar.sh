#!/bin/bash
# arma la v209: ORIGINAL 208 → ORIGINAL 209 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v209/patch_v209.py fuente/208_2026-12-09_app-EMA_ORIGINAL.html fuente/209_2026-12-09_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/209_2026-12-09_app-EMA_ORIGINAL.html "${1:-index.html}"
