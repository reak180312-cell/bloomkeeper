#!/usr/bin/env bash
# Wraps app.html (the artifact-ready fragment) into a standalone index.html
# with the icon and web-app metadata a phone home screen needs.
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
  echo ''
  echo '<link rel="icon" href="favicon.svg" type="image/svg+xml">'
  echo '<link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">'
  echo '<link rel="icon" href="favicon-16.png" sizes="16x16" type="image/png">'
  echo '<link rel="apple-touch-icon" href="apple-touch-icon.png">'
  echo '<link rel="manifest" href="manifest.json">'
  echo ''
  echo '<meta name="apple-mobile-web-app-capable" content="yes">'
  echo '<meta name="mobile-web-app-capable" content="yes">'
  echo '<meta name="apple-mobile-web-app-status-bar-style" content="default">'
  echo '<meta name="apple-mobile-web-app-title" content="Bloomkeeper">'
  echo '<meta name="application-name" content="Bloomkeeper">'
  echo ''
  echo '<style>*{margin:0;padding:0}</style>'
  echo '</head>'
  echo '<body>'
  cat app.html
  echo '</body>'
  echo '</html>'
} > index.html
echo "built index.html ($(wc -l < index.html) lines)"
