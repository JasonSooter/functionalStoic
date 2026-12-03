#!/usr/bin/env node
// Render a 1200x630 link-preview PNG beside every SVG page image in content/.
//
// A note whose frontmatter `image`, `cover`, `banner` or `socialImage` is an
// SVG (the place heroes) gets `<same name>.png` next to it, which
// plugins/social-image uses as the og:image: crawlers don't read SVG. This is
// the rule obsidian-mcp's publish_site uses when it renders the same PNGs, and
// the same pipeline: the dark theme's CSS custom properties are resolved
// first (resvg ignores var()), and the fonts come from fonts/: Space Grotesk
// and JetBrains Mono at the two weights the SVGs use, plus DejaVu Sans as the
// fallback for other scripts (see fonts/README.md).
//
// A PNG already at that path that this script didn't write (committed, or
// from the vault) is left alone; one it wrote is re-rendered when its SVG
// changes. Renders are cached in node_modules/.cache/place-previews by a hash
// of the SVG, the fonts and the renderer, so after the first build only new or
// changed heroes are rendered. More than MAX_FAILURES failed renders fail the
// build; fewer only warn.
//
// Usage: node scripts/render-place-previews.mjs <content dir>

import { createHash } from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads"

const WIDTH = 1200
// Bump to re-render every cached PNG after changing the pipeline.
const RENDER_VERSION = "1"
const IMAGE_KEYS = ["image", "cover", "banner", "socialImage"]
// Renders per worker before it exits (see the memory note in main()).
const BATCH_SIZE = 100
const MAX_WORKERS = 4
// More failed renders than this fails the build (see the end of main()).
const MAX_FAILURES = 10
const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const FONT_DIR = path.join(SITE, "fonts")
const CACHE_DIR = path.join(SITE, "node_modules", ".cache", "place-previews")

// --- SVG theme variables -----------------------------------------------------

const STYLE = /(<style[^>]*>)([\s\S]*?)(<\/style>)/g
const VARS_RULE = /(#light:target~|#dark:target~)?#r\{((?:\s*--[\w-]+\s*:[^;}]*;?)+)\}/g
const VAR_USE = /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g

// The hero convention: `#r{--k:v;...}` holds the default (dark) theme and
// `#light:target~#r{...}` / `#dark:target~#r{...}` the others. Replace every
// var(--k) in the <style> with the chosen theme's value and drop the rules.
export function resolveCssVars(svg, theme = "dark") {
  if (!svg.includes("var(")) return svg
  return svg.replace(STYLE, (_, open, css, close) => {
    const found = {}
    for (const [, prefix, body] of css.matchAll(VARS_RULE)) {
      const name = { "#light:target~": "light", "#dark:target~": "dark" }[prefix ?? ""] ?? "default"
      found[name] ??= {}
      for (const declaration of body.split(";")) {
        const colon = declaration.indexOf(":")
        if (colon > 0) found[name][declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
      }
    }
    const values = { ...found.default, ...found[theme] }
    const resolved = css
      .replace(VARS_RULE, "")
      .replace(VAR_USE, (use, name, fallback) => values[name] ?? fallback ?? use)
    return open + resolved + close
  })
}

// resvg-js bundles an older resvg that ignores the CSS `font` shorthand
// (`.st{font:11px JetBrains Mono,monospace}` came out in the inherited Space
// Grotesk). Spell it out as the longhands that version reads.
const FONT_SHORTHAND =
  /(^|[{;\s])font\s*:\s*((?:(?:italic|oblique|normal|bold|bolder|lighter|[1-9]00)\s+)*)(\d+(?:\.\d+)?px)(?:\/[^\s;}]+)?\s+([^;}]+)/g

export function expandFontShorthand(svg) {
  return svg.replace(STYLE, (_, open, css, close) => {
    const expanded = css.replace(FONT_SHORTHAND, (__, lead, modifiers, size, family) => {
      const longhands = [`font-size:${size}`, `font-family:${family.trim()}`]
      for (const token of modifiers.trim().split(/\s+/).filter(Boolean)) {
        if (/^(italic|oblique)$/.test(token)) longhands.push(`font-style:${token}`)
        else if (token !== "normal") longhands.push(`font-weight:${token}`)
      }
      return lead + longhands.join(";")
    })
    return open + expanded + close
  })
}

// --- which SVGs ----------------------------------------------------------------

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })

const frontmatterOf = (text) => text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ""

// `"[[Attachments/Places/X.svg|alias]]"` -> `Attachments/Places/X.svg`
const cleanValue = (value) =>
  value
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/^!?\[\[|\]\]$/g, "")
    .split("|")[0]
    .replace(/^\.?\//, "")
    .trim()

const nfcLower = (text) => text.normalize("NFC").toLowerCase()

export function pageSvgs(contentDir) {
  const files = walk(contentDir).map((file) => path.relative(contentDir, file).split(path.sep).join("/"))
  const byPath = new Map(files.map((rel) => [nfcLower(rel), rel]))
  const byName = new Map()
  for (const rel of files) {
    const name = nfcLower(path.posix.basename(rel))
    if (!byName.has(name)) byName.set(name, rel)
  }
  const keyLine = new RegExp(`^(?:${IMAGE_KEYS.join("|")}):[ \\t]*(.+)$`, "gm")
  const found = new Set()
  for (const rel of files.filter((file) => file.endsWith(".md"))) {
    const frontmatter = frontmatterOf(fs.readFileSync(path.join(contentDir, rel), "utf8"))
    for (const [, raw] of frontmatter.matchAll(keyLine)) {
      const target = cleanValue(raw)
      if (!nfcLower(target).endsWith(".svg") || /^[a-z]+:|^\/\//i.test(target)) continue
      const hit = byPath.get(nfcLower(target)) ?? byName.get(nfcLower(path.posix.basename(target)))
      if (hit) found.add(hit)
    }
  }
  return [...found].sort()
}

// --- rendering -----------------------------------------------------------------

const fontFiles = () =>
  fs
    .readdirSync(FONT_DIR)
    .filter((name) => /\.(ttf|otf)$/i.test(name))
    .sort()
    .map((name) => path.join(FONT_DIR, name))

function render(svg, fonts, Resvg) {
  const resvg = new Resvg(expandFontShorthand(resolveCssVars(svg)), {
    fitTo: { mode: "width", value: WIDTH },
    // Bundled fonts only, so a build renders the same everywhere. DejaVu Sans is
    // the fallback for labels in other scripts, as on the obsidian-mcp image.
    font: { fontFiles: fonts, loadSystemFonts: false, defaultFontFamily: "DejaVu Sans" },
  })
  return resvg.render().asPng()
}

if (!isMainThread) {
  const { Resvg } = await import("@resvg/resvg-js")
  const { jobs, fonts } = workerData
  for (const { svgPath, cachePath } of jobs) {
    try {
      const png = render(fs.readFileSync(svgPath, "utf8"), fonts, Resvg)
      const tmp = `${cachePath}.${process.pid}.tmp`
      fs.writeFileSync(tmp, png)
      fs.renameSync(tmp, cachePath)
      parentPort.postMessage({ svgPath, ok: true })
    } catch (error) {
      parentPort.postMessage({ svgPath, ok: false, reason: String(error?.message ?? error) })
    }
  }
}

async function main(contentDir) {
  const { Resvg } = await import("@resvg/resvg-js")
  const resvgVersion = JSON.parse(
    fs.readFileSync(path.join(SITE, "node_modules", "@resvg", "resvg-js", "package.json"), "utf8"),
  ).version
  const fonts = fontFiles()
  const salt = createHash("sha256").update(`${RENDER_VERSION}|${resvgVersion}|${WIDTH}`)
  for (const font of fonts) salt.update(path.basename(font)).update(fs.readFileSync(font))
  const saltDigest = salt.digest("hex")
  fs.mkdirSync(CACHE_DIR, { recursive: true })

  // PNGs this script wrote, by absolute path: { key, sha } of the render. A PNG
  // beside a hero is left alone when it isn't one of ours (committed, or from
  // the vault), and re-rendered when it is ours but its SVG has changed.
  const manifestPath = path.join(CACHE_DIR, "written.json")
  const readJson = (file) => {
    try {
      return JSON.parse(fs.readFileSync(file, "utf8"))
    } catch {
      return {}
    }
  }
  const manifest = readJson(manifestPath)
  const sha = (file) => createHash("sha256").update(fs.readFileSync(file)).digest("hex")

  const plan = pageSvgs(contentDir).map((svgRel) => {
    const svgPath = path.join(contentDir, svgRel)
    const pngPath = svgPath.replace(/\.svg$/i, ".png")
    const key = createHash("sha256").update(saltDigest).update(fs.readFileSync(svgPath)).digest("hex")
    return { svgRel, svgPath, pngPath, key, cachePath: path.join(CACHE_DIR, `${key}.png`) }
  })
  const wanted = plan.filter(({ pngPath, key }) => {
    if (!fs.existsSync(pngPath)) return true
    const ours = manifest[pngPath]
    return Boolean(ours && ours.key !== key && ours.sha === sha(pngPath))
  })
  const misses = wanted.filter(({ cachePath }) => !fs.existsSync(cachePath))

  const failed = new Map()
  // Each Resvg instance keeps a few MB of native memory (fonts, pixmap) that
  // V8's GC never sees, so a long-lived worker grows until the build is
  // OOM-killed (~6 GB after 1,500 renders). Workers therefore render one batch
  // and exit, which frees all of it; a few run at a time.
  const batches = Array.from({ length: Math.ceil(misses.length / BATCH_SIZE) }, (_, index) =>
    misses.slice(index * BATCH_SIZE, (index + 1) * BATCH_SIZE),
  )
  const runBatch = (jobs) =>
    new Promise((resolve, reject) => {
      const worker = new Worker(fileURLToPath(import.meta.url), {
        workerData: { jobs: jobs.map(({ svgPath, cachePath }) => ({ svgPath, cachePath })), fonts },
      })
      worker.on("message", ({ svgPath, ok, reason }) => ok || failed.set(svgPath, reason))
      worker.on("error", reject)
      worker.on("exit", resolve)
    })
  const lanes = Math.max(1, Math.min(os.availableParallelism(), MAX_WORKERS, batches.length))
  const queue = [...batches]
  const lane = async () => {
    for (let jobs = queue.shift(); jobs; jobs = queue.shift()) await runBatch(jobs)
  }
  await Promise.all(Array.from({ length: lanes }, lane))

  const written = wanted.filter(({ svgPath, pngPath, cachePath, key }) => {
    if (failed.has(svgPath)) return false
    fs.copyFileSync(cachePath, pngPath)
    manifest[pngPath] = { key, sha: sha(pngPath) }
    return true
  })
  for (const pngPath of Object.keys(manifest)) {
    if (!fs.existsSync(pngPath)) delete manifest[pngPath]
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest))

  // Drop cache entries no current hero uses, so the cache tracks the site.
  const live = new Set(plan.map(({ cachePath }) => path.basename(cachePath)))
  const stale = fs.readdirSync(CACHE_DIR).filter((name) => name.endsWith(".png") && !live.has(name))
  stale.forEach((name) => fs.rmSync(path.join(CACHE_DIR, name)))

  console.log(
    `render-place-previews: ${plan.length} SVG page images, ` +
      `${plan.length - wanted.length} already have a PNG, ` +
      `${written.length - (misses.length - failed.size)} from cache, ` +
      `${misses.length - failed.size} rendered, ${failed.size} failed, ${stale.length} stale cache entries removed`,
  )
  for (const [svgPath, reason] of failed) {
    console.warn(`render-place-previews: failed ${path.relative(contentDir, svgPath)}: ${reason}`)
  }
  // A few failures leave those pages with the SVG as og:image (the page itself
  // is fine) rather than block every publish on one bad hero. Many failures
  // mean the renderer itself is broken (fonts, resvg), so stop the build.
  if (failed.size > MAX_FAILURES) {
    console.error(`render-place-previews: ${failed.size} renders failed (more than ${MAX_FAILURES}); stopping the build`)
    process.exitCode = 1
  }
}

if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const contentDir = process.argv[2]
  if (!contentDir) {
    console.error("usage: render-place-previews.mjs <content dir>")
    process.exit(2)
  }
  await main(path.resolve(contentDir))
}
