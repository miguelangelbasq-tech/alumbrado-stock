#!/bin/bash
# arma la v206: ORIGINAL 205 → ORIGINAL 206 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v206/patch_v206.py fuente/205_2026-12-08_app-EMA_ORIGINAL.html fuente/206_2026-12-09_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/206_2026-12-09_app-EMA_ORIGINAL.html "${1:-index.html}"
