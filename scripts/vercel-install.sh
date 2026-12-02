#!/bin/sh
# Fetch the Quartz engine this site builds with, at the release pinned in
# .quartz-version, into .quartz-engine/ (gitignored), and install its
# dependencies. This repository holds only the site: content, config,
# lockfile, local plugins and overrides. Quartz itself is never committed.
#
# Vercel's build cache (no framework preset) only keeps node_modules/**, so the
# whole engine checkout, its node_modules, installed plugins and OG image/font
# caches are parked in node_modules/.cache/quartz-engine between builds. When
# the pinned version is unchanged the cached engine is reused as-is (no clone,
# no npm ci). When it changes, the engine is fetched fresh, but its caches
# (plugins, OG images, fonts) carry over: vercel-build.sh decides separately
# whether the plugins are still valid.
set -e

VERSION=$(tr -d '[:space:]' < .quartz-version)
ENGINE=.quartz-engine
CACHE=node_modules/.cache/quartz-engine

if [ ! -d "$ENGINE" ] && [ -d "$CACHE" ]; then
  mv "$CACHE" "$ENGINE"
fi

if [ -d "$ENGINE" ] && [ "$(cat "$ENGINE/.quartz-version" 2>/dev/null)" = "$VERSION" ]; then
  echo "vercel-install: reusing cached Quartz $VERSION"
  # Drop overrides copied in by the last build (vercel-build.sh copies them
  # again), so a file removed from this repo doesn't linger in the engine.
  git -C "$ENGINE" checkout -q -- quartz/static quartz/styles
  git -C "$ENGINE" clean -fdq -- quartz/static plugins bibliography.bib
else
  echo "vercel-install: fetching Quartz $VERSION"
  HOLD=$(mktemp -d)
  # Caches worth keeping across a Quartz upgrade.
  for keep in .quartz node_modules/.cache quartz/.quartz-cache; do
    if [ -d "$ENGINE/$keep" ]; then
      mkdir -p "$HOLD/$(dirname "$keep")"
      mv "$ENGINE/$keep" "$HOLD/$keep"
    fi
  done
  rm -rf "$ENGINE"
  git -c advice.detachedHead=false clone -q --depth 1 --branch "$VERSION" \
    https://github.com/jackyzha0/quartz.git "$ENGINE"
  (cd "$ENGINE" && npm ci --no-audit --no-fund)
  for keep in .quartz node_modules/.cache quartz/.quartz-cache; do
    if [ -d "$HOLD/$keep" ]; then
      mkdir -p "$ENGINE/$(dirname "$keep")"
      rm -rf "${ENGINE:?}/$keep"
      mv "$HOLD/$keep" "$ENGINE/$keep"
    fi
  done
  rm -rf "$HOLD"
  printf %s "$VERSION" > "$ENGINE/.quartz-version"
fi
