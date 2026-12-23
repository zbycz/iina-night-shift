#!/bin/sh
# Builds the helper and copies the plugin into IINA.
set -eu
cd "$(dirname "$0")"

plugins="$HOME/Library/Application Support/com.colliderli.iina/plugins"
dest="$plugins/cz.zbytovsky.iina-night-shift.iinaplugin"

./build.sh

rm -f "$plugins/night-shift.iinaplugin-dev" # old development symlink
rm -rf "$dest"
mkdir -p "$dest/bin"
cp Info.json main.js "$dest/"
cp bin/nightshift "$dest/bin/"

echo "Installed to $dest - restart IINA."
