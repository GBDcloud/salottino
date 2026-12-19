#!/usr/bin/env bash
set -euo pipefail

EXT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$EXT_DIR/.." && pwd)"
OUT_DIR="$EXT_DIR/dist"
TMP_DIR="$EXT_DIR/.dist-tmp"

rm -rf "$TMP_DIR"
mkdir -p "$TMP_DIR"

cp "$ROOT_DIR/favicon.svg" "$TMP_DIR/"
cp "$ROOT_DIR/site.webmanifest" "$TMP_DIR/"
cp -R "$ROOT_DIR/styles" "$TMP_DIR/styles"
cp -R "$ROOT_DIR/js" "$TMP_DIR/js"
cp -R "$EXT_DIR/icons" "$TMP_DIR/icons"
cp "$EXT_DIR/manifest.json" "$TMP_DIR/manifest.json"

# Merge extension/newtab-panel.html with the shared diorama in index.html using pure awk (no node required)
awk '
  NR == FNR {
    panel = panel $0 "\n"
    next
  }
  {
    if (in_head) {
      line = $0
      sub(/<body class="phase-day">/, "<body class=\"phase-day mode-newtab\">", line)
      if (index($0, "<div class=\"diorama-frame\">") > 0) {
        in_head = 0
        in_scene = 1
        scene = scene $0 "\n"
        next
      }
      head = head line "\n"
      next
    }
    if (in_scene) {
      if (index($0, "<script type=\"module\" src=\"js/main.js\"></script>") > 0) {
        in_scene = 0
        tail = tail $0 "\n"
        next
      }
      scene = scene $0 "\n"
      next
    }
    tail = tail $0 "\n"
  }
  BEGIN {
    in_head = 1
    in_scene = 0
  }
  END {
    if (scene == "" || tail == "") {
      print "Errore: marker mancanti in index.html" > "/dev/stderr"
      exit 1
    }
    idx = index(panel, "<!--SCENE_SLOT-->")
    if (idx == 0) {
      print "Errore: <!--SCENE_SLOT--> mancante in extension/newtab-panel.html" > "/dev/stderr"
      exit 1
    }
    before = substr(panel, 1, idx - 1)
    after = substr(panel, idx + length("<!--SCENE_SLOT-->"))
    printf "%s%s%s%s%s", head, before, scene, after, tail
  }
' "$EXT_DIR/newtab-panel.html" "$ROOT_DIR/index.html" > "$TMP_DIR/index.html"

rm -rf "$OUT_DIR"
mv "$TMP_DIR" "$OUT_DIR"

echo "Estensione pronta in: $OUT_DIR"
