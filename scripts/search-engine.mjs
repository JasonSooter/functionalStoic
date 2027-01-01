// The search engine scripts/patch-search.mjs puts into the search plugin in
// place of FlexSearch. FlexSearch first builds an index of every note in the
// reader's browser, which took over 6 seconds on a phone. This keeps the notes
// as plain lowercase text and scans them for each query: a few milliseconds for
// several megabytes, with nothing to build.
//
// It has the two FlexSearch methods the plugin calls, plus `setText` for the
// note text, which arrives after the titles. A query matches a note when every
// word in it starts a word of the note, as before.
//
// This function is copied into the browser script as source text, so it can't
// use anything from outside itself.
export function createSearchEngine() {
  const docs = []
  const wordChar = /[\p{L}\p{N}]/u
  // Scripts written without spaces: a match can start anywhere.
  const unspaced = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/

  /** How often `term` starts a word in `text`, counting up to `max`. */
  const count = (text, term, max) => {
    const anywhere = unspaced.test(term[0]) || !wordChar.test(term[0])
    let found = 0
    for (let at = text.indexOf(term); at !== -1; at = text.indexOf(term, at + term.length)) {
      if ((anywhere || at === 0 || !wordChar.test(text[at - 1])) && ++found === max) break
    }
    return found
  }

  const scoreTitle = (title, query, terms) => {
    if (!terms.every((term) => count(title, term, 1))) return 0
    const base = title === query ? 4 : title.startsWith(query) ? 3 : count(title, query, 1) ? 2 : 1
    return base + 1 / (1 + title.length) // shorter titles first
  }

  const searchTitles = (query, terms) =>
    docs.map((doc) => scoreTitle(doc.title, query, terms))

  const searchText = (field, query, terms) => {
    const found = docs.map((doc) => terms.map((term) => count(doc[field], term, 10)))
    // Words few notes contain say more about what is wanted than "of" or "the".
    const weights = terms.map((_, t) => {
      const notes = found.filter((counts) => counts[t] > 0).length
      return Math.log(1 + docs.length / (1 + notes))
    })
    return docs.map((doc, id) => {
      if (!found[id].every(Boolean)) return 0
      let score = 0
      terms.forEach((term, t) => {
        // Ten mentions aren't ten times better than one; being in the title is.
        const inTitle = count(doc.title, term, 1) ? 3 : 0
        score += weights[t] * (1 + Math.log(found[id][t]) + inTitle)
      })
      if (terms.length > 1 && count(doc[field], query, 1)) score *= 1.5 // the words as a phrase
      return score
    })
  }

  return {
    async addAsync(id, { slug, title, content, tags }) {
      docs[id] = {
        slug,
        title: title.toLowerCase(),
        content: content.toLowerCase(),
        tags: tags.join(" ").toLowerCase(),
      }
    },
    /** `text` is { slug: note text }. */
    setText(text) {
      for (const doc of docs) {
        if (text[doc.slug]) doc.content = text[doc.slug].toLowerCase()
      }
    },
    async searchAsync({ query, limit, index }) {
      const phrase = query.toLowerCase().trim()
      const terms = [...new Set(phrase.split(/\s+/).filter(Boolean))]
      if (terms.length === 0) return []
      return index.map((field) => {
        const scores =
          field === "title" ? searchTitles(phrase, terms) : searchText(field, phrase, terms)
        const hits = []
        scores.forEach((score, id) => score > 0 && hits.push([id, score]))
        hits.sort((a, b) => b[1] - a[1] || a[0] - b[0])
        return { field, result: hits.slice(0, limit).map(([id]) => id) }
      })
    },
  }
}
