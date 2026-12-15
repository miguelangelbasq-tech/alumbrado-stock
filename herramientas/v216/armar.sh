#!/bin/bash
# arma la v216: ORIGINAL 215 → ORIGINAL 216 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v216/patch_v216.py fuente/215_2026-12-14_app-EMA_ORIGINAL.html fuente/216_2026-12-15_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/216_2026-12-15_app-EMA_ORIGINAL.html "${1:-index.html}"
