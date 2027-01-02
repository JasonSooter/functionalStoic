#!/usr/bin/env node
// Make the installed search plugin fast.
//
// As published, quartz-community/search waits for the whole content index on
// every page and builds a full-text index of every note in the reader's
// browser, whether or not they search: seconds of work on a phone. This edits
// the plugin's built files so that:
//   - nothing happens until search is opened (or its button pointed at)
//   - titles and tags, which the page already has, can be searched at once
//   - the note text (static/searchIndex.json, from scripts/optimize-build.mjs)
//     joins in when it arrives, without building an index: FlexSearch is
//     replaced by scripts/search-engine.mjs and its code, two thirds of the
//     script, is left out
//
// The edits match code shapes, not minified names. If one no longer matches
// exactly once (a new plugin version), the build fails: update the patterns,
// or drop this script if the plugin has learned to do it itself. Each file is
// always patched from a pristine `.orig` copy, so a cached plugin is safe.
//
// Usage: node scripts/patch-search.mjs <search plugin dir>

import fs from "node:fs"
import path from "node:path"
import { createSearchEngine } from "./search-engine.mjs"

// The plugin keeps its browser script in a template literal, so code put there
// needs these escaped.
const escape = (code) => code.replace(/[\\`]|\$\{/g, "\\$&")

export function patchSearch(source) {
  const replaceOnce = (what, pattern, replacement) => {
    const count = [...source.matchAll(new RegExp(pattern, "g"))].length
    if (count !== 1) throw new Error(`patch-search: "${what}" matched ${count} times, expected 1`)
    source = source.replace(pattern, replacement)
  }

  let engine
  replaceOnce(
    "FlexSearch index",
    /(\w+)=new \w+\.Document\(\{encode:\w+,document:\{[^{}]*index:\[(?:\{[^{}]*\},?)+\]\}\}\)/,
    (_, name) => {
      engine = name
      return `${name}=(${escape(createSearchEngine.toString())})()`
    },
  )

  // FlexSearch comes first in the browser script, up to the object holding its
  // exports. Nothing uses that any more, unless the plugin starts using more of
  // it than the index.
  let library
  replaceOnce(
    "FlexSearch code",
    /var \w+=Object\.create;(?:\\[\s\S]|[^`\\])*?\bvar (\w+)=\{Index:\w+,Charset:[^{}]*Language:\{\}\};/,
    (_, name) => {
      library = name
      return ""
    },
  )
  if (new RegExp(`(?<![\\w$.])${library.replaceAll("$", "\\$")}\\.(?:Document|Index|Encoder|Charset)\\b`).test(source))
    throw new Error("patch-search: FlexSearch is still used")

  // Set up titles and tags once, however many callers are waiting, then fetch
  // the note text and repeat the current search with it. Without the file
  // (`--serve`, which doesn't split the index) the text is already there; if
  // the download fails, titles and tags still work.
  let init
  replaceOnce(
    "init index",
    /async function (\w+)\(\)\{(\w+)\|\|\((\w+)(=await \w+\(\),await \w+\(\),\2=!0)\)\}/,
    (_, name, _flag, notes, rest) => {
      init = name
      return (
        `var searchReady;function ${name}(){return searchReady||(searchReady=(async()=>{${notes}${rest};searchText()})())}` +
        `async function searchText(){let h=document.documentElement;h.dataset.searchLoading="";` +
        `try{let r=await fetch(new URL("searchIndex.json",window.quartzStaticUrl));` +
        `if(r.ok){let t=await r.json();for(let k in t)if(${notes}[k])${notes}[k].content=t[k];${engine}.setText(t)}}` +
        `catch(e){console.warn("[Search] Could not load the note text",e)}delete h.dataset.searchLoading;` +
        `let b=document.querySelector(".search-container.active .search-bar");` +
        `if(b&&b.value)b.dispatchEvent(new Event("input",{bubbles:true}))}` +
        `document.addEventListener("pointerover",e=>{e.target.closest&&e.target.closest(".search-button")&&${name}()},{passive:true});`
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

  // Opening search starts the set-up; typing waits for titles, then reads the box.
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
console.log("patch-search: search runs on demand, without an index")
