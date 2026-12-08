#!/bin/bash
# arma la v203: ORIGINAL 202 → ORIGINAL 203 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v203/patch_v203.py fuente/202_2026-12-07_app-EMA_ORIGINAL.html fuente/203_2026-12-08_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/203_2026-12-08_app-EMA_ORIGINAL.html "${1:-index.html}"
