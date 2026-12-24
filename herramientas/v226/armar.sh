#!/bin/bash
# arma la v226: ORIGINAL 225 → ORIGINAL 226 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v226/patch_v226.py fuente/225_2026-12-24_app-EMA_ORIGINAL.html fuente/226_2026-12-24_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/226_2026-12-24_app-EMA_ORIGINAL.html "${1:-index.html}"
