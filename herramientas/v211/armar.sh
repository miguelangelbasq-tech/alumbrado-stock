#!/bin/bash
# arma la v211: ORIGINAL 210 → ORIGINAL 211 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v211/patch_v211.py fuente/210_2026-12-09_app-EMA_ORIGINAL.html fuente/211_2026-12-09_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/211_2026-12-09_app-EMA_ORIGINAL.html "${1:-index.html}"
