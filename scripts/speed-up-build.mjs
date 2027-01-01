#!/usr/bin/env node
// Make two slow functions in Quartz remember their answers. Between them they
// took most of the build on this site's thousands of notes:
//   - recent-notes filtered and sorted every note again for each page it is on,
//     though the result is the same for all of them
//   - shortest-path link resolution searched the whole list of pages for each
//     link; this looks the name up in a Map instead
// The pages come out the same.
//
// This edits the installed files. The engine is cached between builds, so the
// unedited file is kept beside each as `.orig` to start from next time.
// If a function no longer looks as expected (a new version), it is left alone
// with a warning: the build is then slow, not wrong.
//
// Usage: node scripts/speed-up-build.mjs <quartz engine dir>

import fs from "node:fs"
import path from "node:path"

const LINKS = {
  file: "node_modules/@quartz-community/utils/dist/index.js",
  from: `function _shortestMatch(folder, target, isFolderTarget, allSlugs) {
  const isMultiSegment = target.includes("/");
  let matches = allSlugs.filter((slug2) => {`,
  // Every match ends in the target's last segment or, for a folder, in "index",
  // so only those pages need the original checks. The result doesn't depend on
  // their order. \`allSlugs\` only ever grows while notes are parsed.
  to: `const _slugsByName = new WeakMap();
function _slugsNamed(allSlugs, name) {
  let index = _slugsByName.get(allSlugs);
  if (!index || index.size > allSlugs.length) {
    index = { size: 0, names: new Map() };
    _slugsByName.set(allSlugs, index);
  }
  for (; index.size < allSlugs.length; index.size++) {
    const slug2 = allSlugs[index.size];
    const last = slug2.slice(slug2.lastIndexOf("/") + 1);
    const named = index.names.get(last);
    if (named) named.push(slug2);
    else index.names.set(last, [slug2]);
  }
  return index.names.get(name) ?? [];
}
function _shortestMatch(folder, target, isFolderTarget, everySlug) {
  const isMultiSegment = target.includes("/");
  const name = target.slice(target.lastIndexOf("/") + 1);
  const allSlugs = name === "index" ? _slugsNamed(everySlug, name) : [..._slugsNamed(everySlug, name), ..._slugsNamed(everySlug, "index")];
  let matches = allSlugs.filter((slug2) => {`,
}

const RECENT_PAGES =
  "filterListedPages(allFiles).filter((p2) => !opts.hideTagPages || !isTagPageSlug(p2.slug)).filter((p2) => !opts.hideFolderPages || !isFolderPageSlug(p2.slug)).filter(opts.filter).sort(opts.sort)"
const RECENT = ["dist/index.js", "dist/components/index.js"].map((file) => ({
  file: `.quartz/plugins/recent-notes/${file}`,
  from: `const pages = ${RECENT_PAGES};`,
  // All pages of a build share one \`allFiles\` array; a rebuild makes a new one.
  to: `const sorted = (RecentNotes.sorted ??= new WeakMap());
    if (!sorted.has(allFiles)) sorted.set(allFiles, ${RECENT_PAGES});
    const pages = sorted.get(allFiles);`,
}))

// Ends every file this script has patched.
const MARK = "\n// patched by scripts/speed-up-build.mjs\n"

const [engine] = process.argv.slice(2)
if (!engine) throw new Error("usage: speed-up-build.mjs <quartz engine dir>")
for (const { file, from, to } of [LINKS, ...RECENT]) {
  const target = path.join(engine, file)
  const original = `${target}.orig`
  if (!fs.existsSync(target)) {
    console.warn(`speed-up-build: ${file} not found; the build will be slower`)
    continue
  }
  // Anything but our own patched file is a fresh install, perhaps of a newer
  // version: never put an older copy back over it.
  const current = fs.readFileSync(target, "utf8")
  const patched = current.endsWith(MARK) || current.includes(to)
  if (!patched || !fs.existsSync(original)) fs.writeFileSync(original, current)
  const source = fs.readFileSync(original, "utf8")
  if (source.split(from).length !== 2) {
    console.warn(`speed-up-build: ${file} has changed; left as it is, the build will be slower`)
    fs.writeFileSync(target, source)
    continue
  }
  fs.writeFileSync(target, source.replace(from, () => to) + MARK)
  console.log(`speed-up-build: patched ${file}`)
}
