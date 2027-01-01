#!/usr/bin/env node
// Make the installed search plugin load its index on demand.
//
// As published, quartz-community/search waits for the whole content index on
// every page and builds a full-text index of every note in the reader's
// browser, whether or not they search: seconds of work on a phone. This edits
// the plugin's built files so that happens when search is opened, reading the
// note text from static/searchIndex.json (scripts/optimize-build.mjs).
//
// The edits match code shapes, not minified names. If one no longer matches
// exactly once (a new plugin version), the build fails: update the patterns,
// or drop this script if the plugin has learned to do it itself. Each file is
// always patched from a pristine `.orig` copy, so a cached plugin is safe.
//
// Usage: node scripts/patch-search.mjs <search plugin dir>

import fs from "node:fs"
import path from "node:path"

// The code sits inside a template literal: no backticks, backslashes or "${".
export function patchSearch(source) {
  const replaceOnce = (what, pattern, replacement) => {
    const count = [...source.matchAll(new RegExp(pattern, "g"))].length
    if (count !== 1) throw new Error(`patch-search: "${what}" matched ${count} times, expected 1`)
    source = source.replace(pattern, replacement)
  }

  // Add the note text to the shared index, which the build leaves it out of.
  // Without the file (`--serve`, which doesn't split the index) the text is
  // still in the shared index; if the download fails, titles and tags work.
  replaceOnce(
    "fetch content index",
    /async function (\w+)\(\)\{return await fetchData\}/,
    (_, name) =>
      `async function ${name}(){let d=await fetchData;try{let r=await fetch(new URL("searchIndex.json",window.quartzStaticUrl));` +
      `if(r.ok){let t=await r.json();for(let k in t)if(d[k])d[k].content=t[k]}}` +
      `catch(e){console.warn("[Search] Could not load the note text",e)}return d}`,
  )

  // Build the index once, however many callers are waiting for it.
  let init
  replaceOnce(
    "init index",
    /async function (\w+)\(\)\{(\w+)\|\|\((\w+=await \w+\(\),await \w+\(\),\2=!0)\)\}/,
    (_, name, _flag, body) => {
      init = name
      return (
        `var searchReady;function ${name}(){if(!searchReady){let h=document.documentElement;h.dataset.searchLoading="";` +
        `searchReady=(async()=>{${body}})().finally(()=>{delete h.dataset.searchLoading})}return searchReady}`
      )
    },
  )

  // On navigation, only wire up the search box.
  replaceOnce(
    "nav handler",
    /(async function \w+\(\)\{\w+\(\),)await (\w+)\(\),(await \w+\(\),\w+\(\)\})/,
    (match, before, called, after) => {
      if (called !== init) throw new Error("patch-search: nav handler does not call init index")
      return before + after
    },
  )

  // Opening search starts the load; typing waits for it, then reads the box.
  replaceOnce(
    "show search",
    /(\w+=(\w+)=>\{)(\w+=\2,(\w+)&&\(\4\.style\.zIndex="9999"\))/,
    (_, open, _arg, rest) => `${open}${init}();${rest}`,
  )
  replaceOnce(
    "on type",
    /(\w+=async (\w+)=>\{)(let \w+=\2\.target\.value;)/,
    (_, open, _arg, rest) => `${open}await ${init}();${rest}`,
  )
  return source
}

const [dir] = process.argv.slice(2)
if (!dir) throw new Error("usage: patch-search.mjs <search plugin dir>")
for (const file of ["dist/index.js", "dist/components/index.js"]) {
  const target = path.join(dir, file)
  const original = `${target}.orig`
  if (!fs.existsSync(original)) fs.copyFileSync(target, original)
  fs.writeFileSync(target, patchSearch(fs.readFileSync(original, "utf8")))
}
console.log("patch-search: search loads its index on demand")
