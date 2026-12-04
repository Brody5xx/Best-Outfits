#!/bin/sh
# ------------------------------------------------------------
# actualizar.sh — trae la última versión de Best Outfits desde GitHub
# a tu proyecto de Replit. Úsalo así en el Shell de Replit:
#   curl -fsSL https://raw.githubusercontent.com/Brody5xx/Best-Outfits/main/actualizar.sh | sh
# ------------------------------------------------------------
set -e
T=$(date +%s)
DIR="${1:-$HOME/workspace}"
cd "$DIR" || { echo "No encontré la carpeta $DIR"; exit 1; }
echo "⬇️  Descargando Best Outfits…"
curl -fsSL "https://codeload.github.com/Brody5xx/Best-Outfits/tar.gz/main?t=$T" -o /tmp/bo.tgz || { echo "No pude conectar con GitHub. Revisa tu internet."; exit 1; }
rm -rf /tmp/bo-nuevo && mkdir -p /tmp/bo-nuevo && tar -xzf /tmp/bo.tgz -C /tmp/bo-nuevo --strip-components=1
cp -R /tmp/bo-nuevo/. "$DIR"/
echo "📦 Instalando piezas…"
npm install --no-audit --no-fund >/dev/null 2>&1 || npm install
echo "✅ Listo: Best Outfits está al día."
