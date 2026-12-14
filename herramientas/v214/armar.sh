#!/bin/bash
# arma la v214: ORIGINAL 213 → ORIGINAL 214 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v214/patch_v214.py fuente/213_2026-12-10_app-EMA_ORIGINAL.html fuente/214_2026-12-14_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/214_2026-12-14_app-EMA_ORIGINAL.html "${1:-index.html}"
