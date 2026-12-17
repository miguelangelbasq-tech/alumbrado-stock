#!/bin/bash
# arma la v222: ORIGINAL 221 → ORIGINAL 222 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v222/patch_v222.py fuente/221_2026-12-15_app-EMA_ORIGINAL.html fuente/222_2026-12-17_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/222_2026-12-17_app-EMA_ORIGINAL.html "${1:-index.html}"
