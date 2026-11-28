import { visit } from "unist-util-visit"
import { resolveRelative, slugTag } from "@quartz-community/utils"

// Tag-link repairs that obsidian-flavored-markdown and Quartz's built-in link
// crawling don't do. Emoji-leading tags (#📚/…, #🗓️/…) used to need a markdown pass
// here too; remark-obsidian 2.x tokenizes them, so obsidian-flavored-markdown >= 2.1
// links them itself (quartz-community/obsidian-flavored-markdown#16).

// The built-in link crawling records every internal link as an outgoing edge, tag links included.
// The graph builds its edges from that list, so tags land in it as ordinary nodes —
// `showTags: false` can't suppress them, because it only skips the separate pass over
// `details.tags` (graph.inline.ts:154). Drop tag links from the edge data so the graph
// honours that setting. The tags stay clickable: tag pages are generated from
// `frontmatter.tags`, which this doesn't touch.
function unlinkTagsFromGraph() {
  return (_tree, file) => {
    const links = file.data.links
    if (!Array.isArray(links)) return
    file.data.links = links.filter((link) => !link.startsWith("tags/"))
  }
}

// Link crawling slugifies every link target, and slugifyFilePath reads a path ending
// in two equal segments as an Obsidian folder note (`Folder/Folder.md` -> `folder/index`).
// So a date tag like `🗓️/2023/11/11` links to `tags/🗓️/2023/11/index`, the month,
// while tag-page emits the day at `tags/🗓️/2023/11/11`. This runs after link crawling
// (higher order) and points each tag link back at its own tag page.
function repairTagLinks() {
  return (tree, file) => {
    const slug = file.data.slug
    if (!slug) return
    visit(tree, "element", (node) => {
      if (node.tagName !== "a") return
      const classes = node.properties?.className
      if (!Array.isArray(classes) || !classes.includes("tag-link")) return
      const text = node.children?.[0]?.type === "text" ? node.children[0].value : undefined
      if (!text || /\s/.test(text)) return
      const target = `tags/${slugTag(text.replace(/^#/, ""))}`
      if (node.properties["data-slug"] === target) return
      node.properties["data-slug"] = target
      node.properties.href = resolveRelative(slug, target)
    })
  }
}

export const EmojiTags = () => ({
  name: "EmojiTags",
  htmlPlugins() {
    return [unlinkTagsFromGraph, repairTagLinks]
  },
})
