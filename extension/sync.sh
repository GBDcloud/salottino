#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$(cd "$(dirname "$0")" && pwd)/dist"

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

cp "$ROOT_DIR/index.html" "$OUT_DIR/"
cp "$ROOT_DIR/favicon.svg" "$OUT_DIR/"
cp "$ROOT_DIR/site.webmanifest" "$OUT_DIR/"
cp -R "$ROOT_DIR/styles" "$OUT_DIR/styles"
cp -R "$ROOT_DIR/js" "$OUT_DIR/js"
cp -R "$(dirname "$0")/icons" "$OUT_DIR/icons"
cp "$(dirname "$0")/manifest.json" "$OUT_DIR/manifest.json"

echo "Estensione pronta in: $OUT_DIR"
