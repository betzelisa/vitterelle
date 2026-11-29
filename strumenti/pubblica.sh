#!/usr/bin/env bash
# Prepara la cartella _site: solo i file che devono andare online.
# Lo lancia Cloudflare a ogni pubblicazione (comando di build).
# Restano fuori gli originali delle foto, gli strumenti e le note.
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf _site
mkdir _site
cp index.html 404.html robots.txt _headers _site/
if [ -f sitemap.xml ]; then cp sitemap.xml _site/; fi
cp -r de en css js assets _site/
rm -rf _site/assets/foto/originali _site/assets/foto/LEGGIMI.txt

echo "Pronto: $(find _site -type f | wc -l) file, $(du -sh _site | cut -f1)"
