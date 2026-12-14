#!/bin/bash
# arma la v215: ORIGINAL 214 → ORIGINAL 215 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v215/patch_v215.py fuente/214_2026-12-14_app-EMA_ORIGINAL.html fuente/215_2026-12-14_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/215_2026-12-14_app-EMA_ORIGINAL.html "${1:-index.html}"
