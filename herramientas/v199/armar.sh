#!/bin/bash
# arma la v199: ORIGINAL 198 → ORIGINAL 199 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v199/patch_v199.py fuente/198_2026-12-07_app-EMA_ORIGINAL.html fuente/199_2026-12-07_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/199_2026-12-07_app-EMA_ORIGINAL.html "${1:-index.html}"
