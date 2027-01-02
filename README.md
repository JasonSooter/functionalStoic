# functionalStoic

The content and configuration of [jasonsooter.com](https://www.jasonsooter.com), built with [Quartz](https://quartz.jzhao.xyz). This repository holds only the site; the Quartz engine is fetched at build time at the release pinned in `.quartz-version` (Quartz's `--config` mode, the same way the [Quartz GitHub Action](https://quartz.jzhao.xyz/github-action) builds sites).

| Path | What it is |
| --- | --- |
| `content/` | The published notes and attachments |
| `quartz.config.yaml` | Site configuration |
| `quartz.lock.json` | Plugin pins (read from beside the config) |
| `plugins/` | Local plugins, referenced as `./plugins/<name>` |
| `quartz/static/`, `quartz/styles/*.scss` | Overrides copied over Quartz's own files before each build, including the site's fonts (`static/fonts/`, declared in `styles/fonts.scss`) |
| `bibliography.bib` | Bibliography for the citations plugin |
| `.quartz-version` | The Quartz release to build with; Renovate opens a PR for each new release |
| `renovate.json` | What Renovate updates: the Quartz release, and the GitHub Actions in `.github/workflows` (weekly, grouped) |
| `scripts/vercel-install.sh`, `scripts/vercel-build.sh` | Fetch the engine, apply the overrides, build to `public/` |
| `scripts/render-place-previews.mjs`, `fonts/` | Render the link-preview PNG for each SVG page image (the place heroes) that has none, cached by SVG hash; see `fonts/README.md` |
| `scripts/patch-search.mjs`, `scripts/optimize-build.mjs` | Keep pages light; see [Performance](#performance) |
| `root/` | Files served from the site root that Quartz doesn't generate (`robots.txt`), copied into `public/` after the build |
| `firewall/config.json`, `scripts/apply-firewall.sh` | The Vercel Firewall configuration (crawler blocking); see below |

## Build locally

Needs Node 24.

```shell
npm run install-quartz   # npm install, then clone Quartz at .quartz-version into .quartz-engine/ and npm ci it
npm run build            # copy overrides in, render missing preview PNGs, install plugins, build to public/
```

To serve while editing, pass Quartz's flags through the build script (a plain `npm run build` parks the engine in `node_modules/.cache/quartz-engine/` for Vercel's cache; `npm run install-quartz` moves it back):

```shell
npm run install-quartz
npm run build -- --serve
```

## Performance

Pages load only what they show. Most of it is configuration (`prefetch: hover`, local fonts, the explorer's `sortFn`) and plugins that load on demand; two build steps do the rest:

- `scripts/patch-search.mjs` edits the installed search plugin so nothing happens until search is opened. Titles and tags can then be searched at once, and the note text joins in when it has downloaded. The plugin's FlexSearch index, which took seconds to build on a phone, is replaced by `scripts/search-engine.mjs` (and the library left out of the page), which scans the text for each query (tests: `node --test scripts/search-engine.test.mjs`). The patch matches the plugin's built code and **fails the build** if a new plugin version no longer fits: update the patterns, or drop the script if the plugin is fast by itself by then.
- `scripts/optimize-build.mjs` runs after Quartz. It moves the note text from `static/contentIndex.json` (loaded by every page) to `static/searchIndex.json` (loaded by search), makes WebP copies of the card images (`static/cards/`) and of the images in notes (`static/images/`, up to three sizes), and joins the nine stylesheets into one. The originals stay published for link previews. Converted images are cached in `node_modules/.cache/note-images`.

Every pull request runs Lighthouse on its own build (`.github/workflows/lighthouse.yml`), simulating a phone, and fails past the limits in `lighthouserc.json`. The reports are attached to the run. To run it locally after `npm run build`: `npx @lhci/cli@0.18.0 autorun`. Google Analytics only loads on the live host, so it isn't counted.

`npm run build -- --serve` skips the second step, so a local preview has full-size images and one large content index; search still works.

### Build time

Quartz rebuilds every note each time. `scripts/speed-up-build.mjs` patches two functions, in the recent-notes plugin and in link resolution, that redid work over all notes for every page or link; it cut a local build from over four minutes to about one. If a new version changes either function, the script leaves it alone and prints a warning, so look for `speed-up-build:` in the log if builds get slow again.

## Crawlers

The site is closed to crawlers: search engines, AI crawlers, SEO tools and scraping libraries. Link-preview fetchers (Facebook/iMessage, X, Slack, LinkedIn, Discord, Telegram, WhatsApp…) are still let in, so a shared link keeps its preview. Three layers:

- `root/robots.txt` disallows everything except the link-preview agents, and every response carries `X-Robots-Tag: noindex, …` (`vercel.json`).
- The Vercel Firewall enforces it: the managed AI Bots ruleset denies AI crawlers, Bot Protection challenges other non-browser traffic, and a custom rule denies the user agents listed in `firewall/config.json`. A second rule lets feed readers and polite crawlers past Bot Protection on `/feed.xml`, `/index.xml` and `/robots.txt`, and link-preview user agents past it everywhere (it runs after the deny rule, so named crawlers stay blocked). Previews need this because apps such as WhatsApp and iMessage fetch them from the sender's own device, which Vercel can't verify as a known bot; the cost is that a scraper posing as one of them gets through.
- The firewall isn't part of the deployment. Change it by editing `firewall/config.json` and running `sh scripts/apply-firewall.sh`, which replaces the project's whole firewall configuration.

## Upgrading Quartz

Merge Renovate's `.quartz-version` PR after checking its Vercel preview. Read [Quartz's upgrade notes](https://quartz.jzhao.xyz/getting-started/upgrading) for minor versions.

## Updating plugins

Run the plugin commands from the engine with `--config`, so the lockfile beside the config is the one updated:

```shell
npm run install-quartz   # puts the engine back in .quartz-engine/ if a build parked it
cd .quartz-engine
npx quartz plugin install --config ../quartz.config.yaml --latest   # update the pins in ../quartz.lock.json
```
