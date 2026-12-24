#!/bin/bash
# arma la v223: ORIGINAL 222 → ORIGINAL 223 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v223/patch_v223.py fuente/222_2026-12-17_app-EMA_ORIGINAL.html fuente/223_2026-12-24_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/223_2026-12-24_app-EMA_ORIGINAL.html "${1:-index.html}"
