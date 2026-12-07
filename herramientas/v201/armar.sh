#!/bin/bash
# arma la v201: ORIGINAL 200 → ORIGINAL 201 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v201/patch_v201.py fuente/200_2026-12-07_app-EMA_ORIGINAL.html fuente/201_2026-12-07_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/201_2026-12-07_app-EMA_ORIGINAL.html "${1:-index.html}"
