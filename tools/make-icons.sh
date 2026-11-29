#!/bin/bash
# Génère les icônes PNG à partir de tools/icon.html avec Chrome sans interface.
set -e
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
shot(){ "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --virtual-time-budget=4000 \
  --window-size=$2,$2 --screenshot="$1" "file://$PWD/tools/icon.html?s=$2$3" >/dev/null 2>&1; }
shot icon-512.png 512; shot icon-192.png 192; shot icon-180.png 180; shot icon-32.png 32; shot icon-maskable-512.png 512 "&pad=1"
echo "Icônes générées."
