# functionalStoic

The content and configuration of [jasonsooter.com](https://www.jasonsooter.com), built with [Quartz](https://quartz.jzhao.xyz). This repository holds only the site; the Quartz engine is fetched at build time at the release pinned in `.quartz-version` (Quartz's `--config` mode, the same way the [Quartz GitHub Action](https://quartz.jzhao.xyz/github-action) builds sites).

| Path | What it is |
| --- | --- |
| `content/` | The published notes and attachments |
| `quartz.config.yaml` | Site configuration |
| `quartz.lock.json` | Plugin pins (read from beside the config) |
| `plugins/` | Local plugins, referenced as `./plugins/<name>` |
| `quartz/static/`, `quartz/styles/custom.scss` | Overrides copied over Quartz's own files before each build |
| `bibliography.bib` | Bibliography for the citations plugin |
| `.quartz-version` | The Quartz release to build with; Renovate opens a PR for each new release |
| `scripts/vercel-install.sh`, `scripts/vercel-build.sh` | Fetch the engine, apply the overrides, build to `public/` |

## Build locally

Needs Node 24.

```shell
npm run install-quartz   # clone Quartz at .quartz-version into .quartz-engine/ and npm ci it
npm run build            # copy overrides in, install plugins, build to public/
```

To serve while editing, after the two commands above:

```shell
cd .quartz-engine && npx quartz build --serve --config ../quartz.config.yaml -d ../content
```

## Upgrading Quartz

Merge Renovate's `.quartz-version` PR after checking its Vercel preview. Read [Quartz's upgrade notes](https://quartz.jzhao.xyz/getting-started/upgrading) for minor versions.

## Updating plugins

Run the plugin commands from the engine with `--config`, so the lockfile beside the config is the one updated:

```shell
cd .quartz-engine
npx quartz plugin install --config ../quartz.config.yaml --latest   # update the pins in ../quartz.lock.json
```
