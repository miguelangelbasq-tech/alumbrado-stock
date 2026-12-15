#!/bin/bash
# arma la v217: ORIGINAL 216 → ORIGINAL 217 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v217/patch_v217.py fuente/216_2026-12-15_app-EMA_ORIGINAL.html fuente/217_2026-12-15_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/217_2026-12-15_app-EMA_ORIGINAL.html "${1:-index.html}"
