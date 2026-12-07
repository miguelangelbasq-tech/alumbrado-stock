#!/bin/bash
# arma la v202: ORIGINAL 201 → ORIGINAL 202 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v202/patch_v202.py fuente/201_2026-12-07_app-EMA_ORIGINAL.html fuente/202_2026-12-07_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/202_2026-12-07_app-EMA_ORIGINAL.html "${1:-index.html}"
