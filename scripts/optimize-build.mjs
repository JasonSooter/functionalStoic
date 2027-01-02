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
// 3. Shrink the images in notes. Articles show the original photos, up to 3 MB
//    each. Give each image WebP copies in static/images/ at three sizes for the
//    browser to choose from, its width and height so the page doesn't jump, and
//    lazy loading for all but the first.
// 4. Join the stylesheets. Quartz links nine on every page, most of them under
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

// Converted images, kept between builds like the other caches in this folder:
// an animated GIF takes many seconds.
const CACHE_DIR = path.resolve("node_modules", ".cache", "note-images")
// Bump after changing how images are converted.
const IMAGE_VERSION = "1"

/** `source` as a WebP at most `width` wide. Animations have a quality of their own. */
async function toWebp(source, width, quality = 80) {
  const key = createHash("sha256").update(`${IMAGE_VERSION}:${width}:${quality}:`).update(source).digest("hex")
  const cached = path.join(CACHE_DIR, `${key}.webp`)
  if (fs.existsSync(cached)) return fs.readFileSync(cached)
  const animated = source.subarray(0, 3).toString() === "GIF"
  // An animation's frames count together towards sharp's pixel limit.
  const image = sharp(source, animated ? { animated, limitInputPixels: false } : {})
  const webp = await (animated ? image : image.rotate())
    .resize({ width, withoutEnlargement: true })
    .webp(animated ? { quality: 70, effort: 3 } : { quality })
    .toBuffer()
  fs.mkdirSync(CACHE_DIR, { recursive: true })
  fs.writeFileSync(`${cached}.tmp`, webp)
  fs.renameSync(`${cached}.tmp`, cached)
  return webp
}

/** Write an image under static/<dir>/, named by content hash; returns its site path. */
function publishImage(dir, file, webp) {
  const hash = createHash("sha256").update(webp).digest("hex").slice(0, 8)
  const out = `static/${dir}/${path.parse(file).name}-${hash}.webp`
  fs.mkdirSync(path.join(publicDir, "static", dir), { recursive: true })
  fs.writeFileSync(path.join(publicDir, out), webp)
  return out
}

/** The file in public/ that `src` on `page` points to, or undefined if it's elsewhere. */
function localFile(page, src) {
  if (/^(?:[a-z]+:|\/\/)/i.test(src)) return undefined
  const decoded = decodeURIComponent(src.replaceAll("&amp;", "&").split("#")[0])
  return decoded.startsWith("/")
    ? path.join(publicDir, decoded)
    : path.resolve(path.dirname(page), decoded)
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
  const small = await toWebp(source, CARD_WIDTH)
  return small.length < source.length ? publishImage("cards", file, small) : undefined
}

async function shrinkCards(page) {
  const html = fs.readFileSync(page, "utf8")
  const sources = new Map()
  for (const [, , src] of html.matchAll(CARD_IMAGE)) {
    const file = localFile(page, src)
    if (!file) continue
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

// The reading column is 52rem: one copy fills it, and 1600 covers it on 2x
// screens. 1200 is for phones and for photo-led notes on 2x screens.
const COLUMN = 832
const NOTE_WIDTHS = [COLUMN, 1200, 1600]
// The larger copies are for dense screens, where photos hide more compression.
// Not for PNGs: those are often screenshots, and text shows it.
const DENSE_PHOTO_QUALITY = 70
// Photo-led notes limit their images' height (styles/custom.scss), so a portrait
// photo is much narrower than the column.
const PHOTO_LED = /^<article class="[^"]*\bphoto-led\b/
const PHOTO_LED_HEIGHT = 75 // vh
const ARTICLE = /<article\b[\s\S]*?<\/article>|<figure class="hero-image"[\s\S]*?<\/figure>/g
const noteImages = new Map()

/** Attributes for showing `file` in a note, or undefined to leave it alone. */
function noteImageFor(file) {
  if (!noteImages.has(file)) noteImages.set(file, makeNoteImage(file))
  return noteImages.get(file)
}

async function makeNoteImage(file) {
  if (!/\.(?:png|jpe?g|gif)$/i.test(file) || !fs.existsSync(file)) return undefined
  const source = fs.readFileSync(file)
  const meta = await sharp(source).metadata()
  // EXIF orientations 5-8 are turned on their side.
  const [width, height] = meta.orientation >= 5 ? [meta.height, meta.width] : [meta.width, meta.height]
  const copies = []
  // A small image needs one copy; a second would be the same size.
  for (const max of width <= COLUMN ? [COLUMN] : NOTE_WIDTHS) {
    const dense = max > COLUMN && /\.jpe?g$/i.test(file)
    const webp = await toWebp(source, max, dense ? DENSE_PHOTO_QUALITY : undefined)
    if (webp.length >= source.length) continue
    // From the site root: search previews and popovers show notes inside other
    // pages, and only correct relative `src`, not `srcset`.
    const url = `/${publishImage("images", file, webp).split("/").map(encodeURIComponent).join("/")}`
    copies.push([url, Math.min(width, max)])
    if (width <= max) break // the next would be the same size
  }
  return { width, height, copies }
}

async function shrinkNoteImages(page) {
  const html = fs.readFileSync(page, "utf8")
  let count = 0
  let seen = 0 // every image, also those left alone: only the first loads eagerly
  let out = ""
  let last = 0
  for (const block of html.matchAll(ARTICLE)) {
    const photoLed = PHOTO_LED.test(block[0])
    for (const tag of block[0].matchAll(/<img\b[^>]*>/g)) {
      const first = seen++ === 0
      const src = tag[0].match(/\bsrc="([^"]+)"/)?.[1]
      const file = src && localFile(page, src)
      const image = file && (await noteImageFor(file))
      if (!image) continue
      const { width, height, copies } = image
      let img = tag[0]
      const add = (attributes) => (img = img.replace(/\s*\/?>$/, ` ${attributes}/>`))
      if (copies.length > 0) img = img.replace(`src="${src}"`, () => `src="${copies.at(-1)[0]}"`)
      if (copies.length > 1) {
        add(`srcset="${copies.map(([url, w]) => `${url} ${w}w`).join(", ")}"`)
        const limits = ["100vw", `${COLUMN}px`]
        if (photoLed) limits.push(`${((PHOTO_LED_HEIGHT * width) / height).toFixed(1)}vh`)
        add(`sizes="min(${limits.join(", ")})"`)
      }
      // A size set in the note (`![[photo.jpg|320]]`) stays as it is.
      if (!/\swidth=/.test(img)) add(`width="${width}" height="${height}" data-sized`)
      if (!first && !/\sloading=/.test(img)) add('loading="lazy"')
      const at = block.index + tag.index
      out += html.slice(last, at) + img
      last = at + tag[0].length
      count++
    }
  }
  if (count > 0) fs.writeFileSync(page, out + html.slice(last))
  return count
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
let photos = 0
for (const entry of fs.readdirSync(publicDir, { recursive: true })) {
  if (!entry.endsWith(".html")) continue
  const page = path.join(publicDir, entry)
  images += await shrinkCards(page)
  photos += await shrinkNoteImages(page)
  joinStylesheets(page)
}
console.log(`optimize-build: ${photos} images in notes resized`)
if (bundles.size === 0) throw new Error("optimize-build: found no stylesheets to join")
console.log(`optimize-build: ${images} card images now use a small WebP`)
console.log(`optimize-build: joined the stylesheets into ${bundles.size} file(s)`)
