#!/bin/sh
# Build the site with the Quartz engine that vercel-install.sh put in
# .quartz-engine/, reading content, config and plugin lockfile from this
# repository (Quartz's --config mode, as the Quartz GitHub Action does).
#
# A few things still resolve against the folder Quartz runs from, not the
# config's folder, so they are copied into the engine first:
#   - quartz/static/*, quartz/styles/*.scss: favicon, social image, hero
#     images, fonts and custom styles, over Quartz's own (the GitHub Action
#     copies the same two paths)
#   - plugins/: local plugins, listed in the config as ./plugins/<name>
#   - bibliography.bib: the citations plugin's bibliographyFile
#
# Plugins are cached in .quartz-engine/.quartz/plugins and reused while
# quartz.lock.json is unchanged; when it moves they are wiped and reinstalled,
# so a changed pin can't be served from a stale cache. If the hash can't be
# computed (lockfile missing/unreadable, or no sha1sum/shasum), HASH is empty
# and the plugins are installed fresh: never a false cache hit.
set -e

SITE=$(pwd)
ENGINE=.quartz-engine
CACHE=node_modules/.cache/quartz-engine

cp -R quartz/static/. "$ENGINE/quartz/static/"
cp quartz/styles/*.scss "$ENGINE/quartz/styles/"
rm -rf "$ENGINE/plugins"
cp -R plugins "$ENGINE/plugins"
cp bibliography.bib "$ENGINE/bibliography.bib"

# Link-preview PNGs for SVG page images (the place heroes) that content/ has
# no PNG for, so plugins/social-image can give crawlers a PNG og:image.
# Cached by SVG hash in node_modules/.cache/place-previews.
node scripts/render-place-previews.mjs content

HASH=$( (sha1sum quartz.lock.json 2>/dev/null || shasum quartz.lock.json 2>/dev/null) | cut -c1-12 )
MARKER="$ENGINE/.quartz/plugins/.lockhash"

if [ -n "$HASH" ] && [ -f "$MARKER" ] && [ "$(cat "$MARKER")" = "$HASH" ]; then
  echo "vercel-build: quartz.lock.json unchanged ($HASH) — reusing cached plugins"
else
  [ -n "$HASH" ] || echo "vercel-build: could not hash quartz.lock.json — forcing fresh install"
  echo "vercel-build: fresh plugin install"
  rm -rf "$ENGINE/.quartz/plugins"
fi

cd "$ENGINE"
# --clean skips plugins whose directory already exists (cache hit) and clones
# any that are missing (cache miss / after a wipe).
npx quartz plugin install --clean --config "$SITE/quartz.config.yaml"

# Persist the marker only when we have a real hash; otherwise clear any stale
# one so the next build never treats an empty hash as a cache hit.
mkdir -p .quartz/plugins
if [ -n "$HASH" ]; then
  printf %s "$HASH" > .quartz/plugins/.lockhash
else
  rm -f .quartz/plugins/.lockhash
fi

# Search loads its index when opened, not on every page.
node "$SITE/scripts/patch-search.mjs" .quartz/plugins/search
# Two functions that took most of the build remember their answers.
node "$SITE/scripts/speed-up-build.mjs" .

# Extra arguments go to `quartz build`, e.g. `npm run build -- --serve` to
# preview locally; the engine then stays in .quartz-engine/ after you stop it.
npx quartz build --config "$SITE/quartz.config.yaml" -d "$SITE/content" -o "$SITE/public" "$@"
cd "$SITE"

# Split the search text from the content index and shrink card images.
node scripts/optimize-build.mjs public "$ENGINE"

# Files served from the site root that Quartz doesn't generate (robots.txt).
cp -R root/. public/

# Fail rather than deploy a site without its favicon and social images: Quartz
# silently skips quartz/static when the engine sits under an ignored path
# without its own git root (see vercel-install.sh).
for override in quartz/static/*; do
  if [ ! -e "public/static/${override#quartz/static/}" ]; then
    echo "vercel-build: public/static is missing ${override#quartz/static/}" >&2
    exit 1
  fi
done

# Park the engine (with its plugins and OG caches) where Vercel's build cache
# keeps it for the next build.
rm -rf "$CACHE"
mkdir -p "$(dirname "$CACHE")"
mv "$ENGINE" "$CACHE"
