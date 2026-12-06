#!/bin/sh
set -eu
url=${RENDER_EXTERNAL_URL%/}
if ! printf '%s\n' "$url" | grep -Eq '^https://[a-z0-9-]+\.onrender\.com$'; then
  printf '%s\n' 'RENDER_EXTERNAL_URL must be the HTTPS Render site URL.' >&2
  exit 1
fi
mkdir -p public
cp -R dist/. public/
sed "s|https://briffeiro-dj.richardgraca.chatgpt.site|$url|g" dist/index.html > public/index.html
test -s public/index.html
