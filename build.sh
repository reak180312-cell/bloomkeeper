#!/usr/bin/env bash
# Wraps app.html (the artifact-ready fragment) into a standalone index.html.
# app.html is the single source of truth; index.html is generated.
set -e
cd "$(dirname "$0")"
{
  echo '<!doctype html>'
  echo '<html lang="en">'
  echo '<head>'
  echo '<meta charset="utf-8">'
  echo '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
  echo '<meta name="theme-color" content="#FDF4F7">'
  echo '<meta name="description" content="A daily growth journal: two tasks a day, XP, streaks, and a character you dress with what you earn.">'
  echo '<style>*{margin:0;padding:0}</style>'
  echo '</head>'
  echo '<body>'
  cat app.html
  echo '</body>'
  echo '</html>'
} > index.html
echo "built index.html ($(wc -l < index.html) lines)"
