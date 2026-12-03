# Fonts for link-preview PNGs

`scripts/render-place-previews.mjs` renders each place hero SVG to a 1200×630 PNG for link previews. The SVGs name `'Space Grotesk'` and `'JetBrains Mono'` at weights 400 and 600, and labels in other scripts need a fallback. Only these files are loaded (no system fonts), so every build renders the same.

| File | Source | License |
| --- | --- | --- |
| `SpaceGrotesk-Regular.ttf`, `SpaceGrotesk-SemiBold.ttf` | `wght=400` / `wght=600` instances of [floriankarsten/space-grotesk@03507d0 `SpaceGrotesk[wght].ttf`](https://github.com/floriankarsten/space-grotesk/blob/03507d024a01282884232081fc6011c09ff4e849/fonts/ttf/SpaceGrotesk%5Bwght%5D.ttf) | SIL OFL 1.1, `OFL-SpaceGrotesk.txt` |
| `JetBrainsMono-Regular.ttf`, `JetBrainsMono-SemiBold.ttf` | `wght=400` / `wght=600` instances of [JetBrains/JetBrainsMono@1937130 `JetBrainsMono[wght].ttf`](https://github.com/JetBrains/JetBrainsMono/blob/19371302b95d218af43299bce79ddbddd0bc364d/fonts/variable/JetBrainsMono%5Bwght%5D.ttf) | SIL OFL 1.1, `OFL-JetBrainsMono.txt` |
| `DejaVuSans.ttf`, `DejaVuSans-Bold.ttf` | [`dejavu-fonts-ttf@2.37.3`](https://www.npmjs.com/package/dejavu-fonts-ttf) | DejaVu/Bitstream Vera license, `LICENSE-DejaVu.txt` |

These are the variable fonts obsidian-mcp bundles for the same job, as static instances. The resvg inside `@resvg/resvg-js` can't pick a weight from a variable font, so each weight is its own file, made with:

```shell
fonttools varLib.instancer SpaceGrotesk-Variable.ttf wght=600 -o SpaceGrotesk-SemiBold.ttf
```

with the name table then set to family `Space Grotesk` / `JetBrains Mono` and `usWeightClass` to the weight. Neither OFL declares a Reserved Font Name, so the instances keep the family names.

DejaVu Sans is the fallback because it is the only font on the obsidian-mcp image (`fonts-dejavu-core`), so previews match the ones it rendered. It covers Cyrillic, Greek, Arabic, Hebrew and Armenian; CJK, Hangul, Thai and Indic labels render as missing-glyph boxes, as they did before. Adding a font that covers them here (e.g. Noto Sans CJK) and bumping `RENDER_VERSION` would fix those previews.
