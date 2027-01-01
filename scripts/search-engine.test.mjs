import assert from "node:assert/strict"
import test from "node:test"
import { createSearchEngine } from "./search-engine.mjs"

const notes = {
  berlin: { title: "Berlin", tags: ["travel/germany"], text: "The capital. The Berlin Wall fell in 1989." },
  palace: { title: "Berlin Palace", tags: ["places"], text: "A wall of the palace survived in Berlin." },
  cafe: { title: "Coffeeneuring", tags: ["cycling"], text: "Riding (slowly) to Resvés for coffee." },
  tokyo: { title: "東京", tags: [], text: "大東京の地図" },
}
const slugs = Object.keys(notes)

async function engineWith({ text }) {
  const engine = createSearchEngine()
  for (const [id, slug] of slugs.entries()) {
    await engine.addAsync(id, { id, slug, title: notes[slug].title, tags: notes[slug].tags, content: "" })
  }
  if (text) engine.setText(Object.fromEntries(slugs.map((slug) => [slug, notes[slug].text])))
  return async (query, field, limit = 10) => {
    const [{ result }] = await engine.searchAsync({ query, limit, index: [field] })
    return result.map((id) => slugs[id])
  }
}

test("titles and tags work before the note text arrives", async () => {
  const search = await engineWith({ text: false })
  assert.deepEqual(await search("ber", "title"), ["berlin", "palace"])
  assert.deepEqual(await search("germany", "tags"), ["berlin"])
  assert.deepEqual(await search("capital", "content"), [])
})

test("every word has to start a word of the note", async () => {
  const search = await engineWith({ text: true })
  assert.deepEqual(await search("capital 1989", "content"), ["berlin"])
  assert.deepEqual(await search("capital palace", "content"), [])
  assert.deepEqual(await search("erlin", "content"), [])
  assert.deepEqual(await search("SLOW", "content"), ["cafe"])
  assert.deepEqual(await search("resvés", "content"), ["cafe"])
})

test("the words as a phrase rank first", async () => {
  const search = await engineWith({ text: true })
  assert.deepEqual(await search("berlin wall", "content"), ["berlin", "palace"])
})

test("Japanese matches anywhere, and empty queries match nothing", async () => {
  const search = await engineWith({ text: true })
  assert.deepEqual(await search("東京", "content"), ["tokyo"])
  const engine = createSearchEngine()
  assert.deepEqual(await engine.searchAsync({ query: "  ", limit: 5, index: ["title"] }), [])
})
