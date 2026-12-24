#!/bin/bash
# arma la v224: ORIGINAL 223 → ORIGINAL 224 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v224/patch_v224.py fuente/223_2026-12-24_app-EMA_ORIGINAL.html fuente/224_2026-12-24_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/224_2026-12-24_app-EMA_ORIGINAL.html "${1:-index.html}"
