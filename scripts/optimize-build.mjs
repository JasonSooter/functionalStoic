#!/usr/bin/env node
// Make the built site lighter to load. Runs after `quartz build`.
//
// 1. Split the content index. Every page loads static/contentIndex.json for the
//    explorer and graph, and most of it is note text only search reads. Move
//    the text to static/searchIndex.json ({ slug: text }), which search loads
//    when it is opened (scripts/patch-search.mjs).
// 2. Shrink card images. plugins/blog-extras' cards on /, /blog and /notes show
//    the original attachment, up to 3200px wide. Point them at a WebP copy in
//    static/cards/, named by content hash. Attachments stay as they are for the
//    notes themselves and for link previews.
// 3. Join the stylesheets. Quartz links nine on every page, most of them under
//    1 KB, and a page shows nothing until the last has arrived.
//
// Usage: node scripts/optimize-build.mjs <public dir> <quartz engine dir>

import { createHash } from "node:crypto"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

const [publicDir, engineDir] = process.argv.slice(2).map((p) => path.resolve(p))
// sharp comes with Quartz, so the site doesn't need its own copy.
const sharp = createRequire(path.join(engineDir, "package.json"))("sharp")

// Cards are at most ~400 CSS px wide; 800 covers 2x screens.
const CARD_WIDTH = 800
const CARD_IMAGE = /(class="[^"]*\b(?:post|note)-card-image\b[^"]*"[^>]*><img\b[^>]*?\bsrc=")([^"]+)(")/g
const RASTER = /\.(?:png|jpe?g)$/i

function splitContentIndex() {
  const file = path.join(publicDir, "static", "contentIndex.json")
  const index = JSON.parse(fs.readFileSync(file, "utf8"))
  const text = {}
  for (const [slug, entry] of Object.entries(index)) {
    if (entry.content) text[slug] = entry.content
    delete entry.content
  }
  if (Object.keys(text).length === 0) throw new Error("optimize-build: no note text in contentIndex.json")
  fs.writeFileSync(path.join(publicDir, "static", "searchIndex.json"), JSON.stringify(text))
  fs.writeFileSync(file, JSON.stringify(index))
  console.log(`optimize-build: moved the text of ${Object.keys(text).length} notes to searchIndex.json`)
}

const cards = new Map()

/** The site-root path of the small copy of `file`, or undefined to keep the original. */
function cardFor(file) {
  if (!cards.has(file)) cards.set(file, makeCard(file))
  return cards.get(file)
}

async function makeCard(file) {
  if (!RASTER.test(file) || !fs.existsSync(file)) return undefined
  const source = fs.readFileSync(file)
  const small = await sharp(source)
    .rotate() // apply the EXIF orientation, which the copy doesn't keep
    .resize({ width: CARD_WIDTH, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer()
  if (small.length >= source.length) return undefined
  const hash = createHash("sha256").update(small).digest("hex").slice(0, 8)
  const out = `static/cards/${path.parse(file).name}-${hash}.webp`
  fs.mkdirSync(path.join(publicDir, "static", "cards"), { recursive: true })
  fs.writeFileSync(path.join(publicDir, out), small)
  return out
}

async function shrinkCards(page) {
  const html = fs.readFileSync(page, "utf8")
  const sources = new Map()
  for (const [, , src] of html.matchAll(CARD_IMAGE)) {
    if (/^(?:[a-z]+:)?\/\//i.test(src)) continue
    const decoded = decodeURIComponent(src.replaceAll("&amp;", "&"))
    const file = decoded.startsWith("/")
      ? path.join(publicDir, decoded)
      : path.resolve(path.dirname(page), decoded)
    const card = await cardFor(file)
    if (!card) continue
    const relative = path.relative(path.dirname(page), path.join(publicDir, card))
    sources.set(src, relative.split(path.sep).map(encodeURIComponent).join("/"))
  }
  if (sources.size === 0) return 0
  const replaced = html.replace(CARD_IMAGE, (all, before, src, after) =>
    sources.has(src) ? before + sources.get(src) + after : all,
  )
  fs.writeFileSync(page, replaced)
  return sources.size
}

const STYLESHEET = /<link href="([^"]+)" rel="stylesheet"[^>]*>/g
const bundles = new Map()

/** File name of the stylesheet holding `files` (absolute paths) in order. */
function bundleFor(files) {
  const key = files.join("\n")
  if (!bundles.has(key)) {
    const css = files.map((file) => {
      const text = fs.readFileSync(file, "utf8")
      if (/@import\b/.test(text)) throw new Error(`optimize-build: ${file} has an @import`)
      // The bundle sits in the site root, so relative URLs only work from there.
      const urls = [...text.matchAll(/url\(\s*["']?([^"')]+)/g)].map(([, url]) => url)
      if (path.dirname(file) !== publicDir && urls.some((url) => !/^(?:data:|https?:|\/|#)/.test(url)))
        throw new Error(`optimize-build: ${file} has a relative url()`)
      return text
    })
    const content = css.join("\n")
    const hash = createHash("sha256").update(content).digest("hex").slice(0, 8)
    // `index-<hash>.css` is the name vercel.json's long-lived cache rule covers.
    fs.writeFileSync(path.join(publicDir, `index-${hash}.css`), content)
    bundles.set(key, `index-${hash}.css`)
  }
  return bundles.get(key)
}

function joinStylesheets(page) {
  const html = fs.readFileSync(page, "utf8")
  const end = html.indexOf("</head>")
  const head = html.slice(0, end)
  const links = [...head.matchAll(STYLESHEET)].filter(([, href]) => !/^(?:https?:)?\/\//.test(href))
  if (links.length < 2) return
  const files = links.map(([, href]) =>
    href.startsWith("/") ? path.join(publicDir, href) : path.resolve(path.dirname(page), href),
  )
  const first = links[0][1]
  const bundle = first.replace(/[^/]+$/, bundleFor(files))
  let joined = head
  for (const [link] of links.slice(1)) joined = joined.replace(link, "")
  // Also updates the preload hint for the first stylesheet.
  joined = joined.replaceAll(`href="${first}"`, `href="${bundle}"`)
  fs.writeFileSync(page, joined + html.slice(end))
}

splitContentIndex()
let images = 0
for (const entry of fs.readdirSync(publicDir, { recursive: true })) {
  if (!entry.endsWith(".html")) continue
  const page = path.join(publicDir, entry)
  images += await shrinkCards(page)
  joinStylesheets(page)
}
if (bundles.size === 0) throw new Error("optimize-build: found no stylesheets to join")
console.log(`optimize-build: ${images} card images now use a small WebP`)
console.log(`optimize-build: joined the stylesheets into ${bundles.size} file(s)`)
