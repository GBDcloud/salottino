#!/usr/bin/env bash
set -euo pipefail

EXT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$EXT_DIR/.." && pwd)"
OUT_DIR="$EXT_DIR/dist"

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

cp "$ROOT_DIR/favicon.svg" "$OUT_DIR/"
cp "$ROOT_DIR/site.webmanifest" "$OUT_DIR/"
cp -R "$ROOT_DIR/styles" "$OUT_DIR/styles"
cp -R "$ROOT_DIR/js" "$OUT_DIR/js"
cp -R "$EXT_DIR/icons" "$OUT_DIR/icons"
cp "$EXT_DIR/manifest.json" "$OUT_DIR/manifest.json"

node -e '
const fs = require("fs");
const path = require("path");
const rootDir = process.argv[1];
const extDir = process.argv[2];
const outDir = process.argv[3];

const baseHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
const panelHtml = fs.readFileSync(path.join(extDir, "newtab-panel.html"), "utf8");

const startMarker = "<div class=\"diorama-frame\">";
const scriptMarker = "<script type=\"module\" src=\"js/main.js\"></script>";
const startIdx = baseHtml.indexOf(startMarker);
const scriptIdx = baseHtml.indexOf(scriptMarker);
if (startIdx === -1 || scriptIdx === -1) {
  throw new Error("Impossibile trovare i marker in index.html");
}

const headAndOpen = baseHtml.slice(0, startIdx).replace("<body class=\"phase-day\">", "<body class=\"phase-day mode-newtab\">");
const dioramaMarkup = baseHtml.slice(startIdx, scriptIdx).trim();
const tail = baseHtml.slice(scriptIdx);

const merged = headAndOpen + panelHtml.replace("<!--SCENE_SLOT-->", dioramaMarkup) + "\n  " + tail;
fs.writeFileSync(path.join(outDir, "index.html"), merged, "utf8");
' "$ROOT_DIR" "$EXT_DIR" "$OUT_DIR"

echo "Estensione pronta in: $OUT_DIR"
