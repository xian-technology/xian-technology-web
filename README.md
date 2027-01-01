# xian-technology-web

[![CI](https://github.com/xian-technology/xian-technology-web/actions/workflows/validate.yml/badge.svg)](https://github.com/xian-technology/xian-technology-web/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

`xian-technology-web` is the website of Xian Technology,
[xian.technology](https://xian.technology). It introduces Xian, helps people get a wallet,
and points developers to the tools and guides. Visitors can run a real smart contract in
the browser on the homepage.

This repo is the brand site. Developer documentation lives in
[`xian-docs-web`](https://github.com/xian-technology/xian-docs-web).

## Overview

The site is built with [Astro](https://astro.build). Its pages are finished HTML, except
the live network, the roadmap, the contact form and the wallet downloads, which a small Node server answers
on request.

```mermaid
flowchart LR
  Visitor["Site visitor"] --> Proxy["HTTPS reverse proxy"]
  Proxy --> Server["Astro Node server"]
  Server --> Static["Prerendered pages and files"]
  Server --> Network["/network: network reader"]
  Server --> Roadmap["/roadmap: Fizzy client"]
  Server --> Contact["/contact: SMTP delivery"]
  Server --> Downloads["/download/*: latest wallet release"]
  Network --> Node["Xian node"]
  Roadmap --> Fizzy["Fizzy API"]
  Contact --> Mail["Outgoing mail"]
  Downloads --> GitHub["GitHub releases"]
```

| Address | Content |
| --- | --- |
| `/` | what Xian is, a live contract lab, the ecosystem and an FAQ |
| `/use` | wallets, installation and apps for users |
| `/build` | workflow, tools and guides for developers |
| `/network` | the newest blocks of a network, the XIAN supply, fees and the rules planned for mainnet |
| `/about`, `/roadmap`, `/contact` | the team, planned work and a contact form |
| `/download/browser-wallet`, `/download/android-wallet` | extension ZIP and signed Android APK |
| `/download/windows-wallet`, `/download/macos-wallet` | Windows x64 installer and universal macOS DMG |
| `/download/linux-wallet`, `/download/linux-wallet-deb` | Linux x64 AppImage and Debian package |
| `/llms.txt` | the site as plain text for AI agents |

The download links check current wallet filenames against the stable release
version. Android looks for `xian-wallet-app-X.Y.Z-android.apk`. Older
`xian-wallet-app-X.Y.Z.apk`, `xian-wallet-mobile-X.Y.Z.apk` and
`wallet-X.Y.Z.apk` files must also match the release version.
If the expected file is missing or ambiguous, the site opens the release page.

All text, links and project addresses are in `src/data.ts`.
[docs/SITE.md](docs/SITE.md) describes each part.

## Quick Start

You need Node.js 22.23.4 or newer (CI uses 24).

```bash
npm ci
npm run dev                # http://localhost:4321
```

Run it as in production:

```bash
npm run build
HOST=127.0.0.1 PORT=8001 npm start     # node dist/server/entry.mjs
```

One port serves the pages, the files and the on-demand routes. The server speaks plain
HTTP, so put it behind an HTTPS reverse proxy. [docs/HOSTING.md](docs/HOSTING.md) lists the
headers and the content security policy it needs.

## Configuration

`npm run dev` reads `.env`; the production server reads the process environment. The site
works without any of these. They turn on the live network, the live roadmap and the contact form.

| Variable | Default | Meaning |
| --- | --- | --- |
| `HOST`, `PORT` | `localhost`, `4321` | address the production server listens on |
| `XIAN_NODE_URL` | unset | RPC address of an indexed node; needed for the live figures on `/network`. Only the server reads it |
| `FIZZY_TOKEN` | unset | read-only Fizzy API token; needed for live roadmap data |
| `FIZZY_ACCOUNT_SLUG` | `1` | Fizzy account |
| `FIZZY_BOARD_ID` | `03fiomkit5oknquymk0ooi26m` | Fizzy board |
| `FIZZY_BASE_URL` | `https://tasks.xian.technology` | Fizzy address |
| `FIZZY_EXCLUDE_TAGS` | unset | comma-separated tags to hide from the roadmap; case does not matter |
| `CONTACT_EMAIL_TO` | `info@xian.technology` | recipient of contact messages |
| `CONTACT_EMAIL_FROM` | `SMTP_USERNAME` or the recipient | sender of contact messages |
| `SMTP_HOST` | unset | mail server; needed to send messages |
| `SMTP_PORT` | `587` | mail server port |
| `SMTP_USERNAME`, `SMTP_PASSWORD` | unset | mail login; a username needs a password |
| `SMTP_USE_TLS` | `true` | require STARTTLS |
| `SMTP_USE_SSL` | `false` | use SMTPS |
| `CONTACT_SUBMISSION_COOLDOWN_SECONDS` | `30` | pause the browser shows after a message |
| `CONTACT_RATE_PER_CLIENT` | `3` | messages per client address and window |
| `CONTACT_RATE_PER_CLIENT_WINDOW_SECONDS` | `600` | that window |
| `CONTACT_RATE_GLOBAL` | `30` | messages of all clients per window |
| `CONTACT_RATE_GLOBAL_WINDOW_SECONDS` | `3600` | that window |
| `CONTACT_TRUSTED_PROXY_HOPS` | `0` | reverse proxies in front of the server; selects the client address from `X-Forwarded-For` |

Limits, a pause and switches with an invalid value fall back to the defaults.

## Updating the Contract Lab

The lab runs the published `@xian-tech/vm` package from a copy in `public/vm/`, so a build
needs no separate VM. To update it, set `VM_VERSION` to the published version
that matches the target node.

```bash
npm install --save-dev --save-exact "@xian-tech/vm@${VM_VERSION:?choose a published VM version}"
npm run sync:vm
npm test
```

Commit the npm manifest, the lockfile and `public/vm/` together. CI compares the bindings,
the WebAssembly binary, the license and the notices with the locked npm archive.

## Principles

- **Brand site, not docs.** Marketing, the contact form and the public roadmap live here.
- **Static first.** Agents and crawlers can read every page. JavaScript only adds motion,
  form hints and the lab.
- **Live data is optional.** Without a node or a Fizzy token, the network page and the
  roadmap show a fallback.
- **Deployment settings stay outside.** Addresses, ports and proxy behavior belong to the
  deployment.
- **No tracking needed.** Every page works without third-party analytics.

## Key Directories

- `src/pages/` — one file per route; `network.astro`, `network.json.ts`,
  `roadmap.astro`, `contact.astro` and `download/[wallet].ts` run on request
- `src/sections/` — the homepage sections
- `src/components/`, `src/layouts/` — shared parts and the page shell
- `src/data.ts`, `src/icons.ts` — all content and the icons in use
- `src/lib/` — code highlighting, and what browser and server share: the contact rules and
  the wording of the live network
- `src/server/` — network reader, Fizzy client, roadmap, contact, rate limits, mail and settings
- `src/scripts/`, `src/styles/` — client script and CSS
- `public/` — files served as they are: `vm/`, `js/lab/`, `fonts/`, `team/`, `llms.txt`
- `scripts/` — `sync-vm.mjs`, which copies the locked VM into `public/vm/`
- `tests/` — render every page, run the displayed contracts and cover the server
- `docs/` — site content and hosting

## Validation

```bash
npm ci
npm run check      # types
npm test
npm run build
```

## Related Docs

- [AGENTS.md](AGENTS.md) — guidance for AI agents and contributors
- [docs/SITE.md](docs/SITE.md) — pages, content, design and roadmap data
- [docs/HOSTING.md](docs/HOSTING.md) — reverse proxy, headers and content security policy
- [src/README.md](src/README.md) — source layout

## License

MIT, see [LICENSE](LICENSE).
