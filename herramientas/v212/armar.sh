#!/bin/bash
# arma la v212: ORIGINAL 211 → ORIGINAL 212 → index (ESBUILD=ruta de esbuild si no está instalado)
set -e; cd "$(dirname "$0")/../.."
python3 herramientas/v212/patch_v212.py fuente/211_2026-12-09_app-EMA_ORIGINAL.html fuente/212_2026-12-10_app-EMA_ORIGINAL.html
node herramientas/compactar80.js fuente/212_2026-12-10_app-EMA_ORIGINAL.html "${1:-index.html}"
