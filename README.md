# xian-technology-web

`xian-technology-web` is the public marketing and information website for
Xian Technology at [xian.technology](https://xian.technology). It is an
[Astro](https://astro.build) site: every page is prerendered HTML, except the
Fizzy-backed roadmap, the contact form and the wallet download redirect, which
a small Node server answers on request.

This repo is the *brand site*, not the documentation. Developer
documentation lives in [`xian-docs-web`](../xian-docs-web).

## Public entry points

The site is a homepage, a page for people who want a wallet, a page for
developers, About, Roadmap, Contact and a 404 page.

- **Homepage** — the hero with the Xian mark drawn from committed blocks, why
  Xian, why Python contracts (an annotated token contract), a live contract
  lab, the execution path, the build workflow, the ecosystem, agent resources
  and FAQ.
- **Paths** — under the hero, visitors choose between `/use` (wallets,
  installation, user apps), `/build` (workflow, tools, builder apps, guides)
  and `/llms.txt` for agents.
- **Wallet download** — `/download/browser-wallet` and `/download/android-wallet`
  redirect to the extension archive and the APK in the latest releases of
  `xian-wallet-browser` and `xian-wallet-mobile`. Each release must hold exactly
  one matching file (`xian-wallet-extension-*.zip`, `*.apk`); GitHub’s "latest"
  skips pre-releases. The iOS button opens the build guide in the docs, because releases hold no iOS app. The lookup uses GitHub's
  public API, is cached for ten minutes and falls back to the release page, so
  the server needs outbound HTTPS to `api.github.com` for the direct download.
- **Live lab** — runs the token contract in the browser through the
  published `@xian-tech/vm` npm package (served from `public/vm/`, driven by
  `public/js/lab/`). Execution is local: no signatures, consensus or fees.
- **Agents** — `public/llms.txt` is served as plain text at the site root.
  The header's Human/Agent switch renders it in a dialog.
- **Content** — all copy, links and project hosts live in `src/data.ts`.
  The project hosts (`https://<host>.xian.technology`) are planned
  destinations until `open` is set on the project. Keep availability language aligned with the workspace launch
  status.
- **Design** — plain CSS in `src/styles/site.css` (dark and light themes,
  reduced-motion support, crossfades between pages) on top of Tailwind's
  preflight in `src/styles/reset.css`. Archivo and JetBrains Mono are
  self-hosted under the OFL licenses in `public/fonts/`. Behavior is
  progressive: `src/scripts/site.js` starts the hero canvas, the lab and the
  small interactions; every section is readable without JavaScript, and the
  contact form posts without it.

## Site Flow

```mermaid
flowchart LR
  Visitor["Site visitor"] --> Proxy["HTTPS reverse proxy"]
  Proxy --> Server["Astro Node server"]
  Server --> Static["Prerendered pages and files"]
  Server --> Roadmap["/roadmap: Fizzy client"]
  Server --> Contact["/contact: SMTP delivery"]
  Roadmap --> Fizzy["Fizzy API"]
  Contact --> Mail["Outgoing mail"]
  Docs["xian-docs-web"] -. developer docs .-> Visitor
```

## Quick Start

```bash
npm ci
npm run dev                # http://localhost:4321
```

Production:

```bash
npm ci
npm run build
HOST=127.0.0.1 PORT=8001 npm start     # node dist/server/entry.mjs
```

The standalone server serves the prerendered pages, the static files and the
two on-demand routes from one port. It speaks plain HTTP: put it behind an
HTTPS reverse proxy.

## Principles

- **Brand site, not docs.** Public developer documentation belongs in
  `xian-docs-web`. This repo is for marketing, the public landing
  surface, the contact form, and the public roadmap view.
- **Static first.** Pages are prerendered HTML that agents and crawlers can
  read; JavaScript only adds motion, live form hints and the lab.
- **Live data is optional.** The roadmap loads from the Fizzy API when
  `FIZZY_TOKEN` is configured; without it the page renders a fallback.
- **Explicit runtime configuration.** Hosting URLs, ports, and reverse-proxy
  behavior belong to the deployment configuration.
- **No analytics-only build paths.** All public surfaces are usable
  without third-party tracking enabled.

## Configuration

`npm run dev` reads `.env`; the production server reads the process
environment. These settings are only needed for live data and contact-form
delivery; the site renders without them.

| Variable                                 | Purpose                                                                     | Default                         |
| ---------------------------------------- | --------------------------------------------------------------------------- | ------------------------------- |
| `HOST`, `PORT`                           | Address the production server listens on                                    | `localhost`, `4321`             |
| `FIZZY_TOKEN`                            | Read-only Fizzy API token (required for live roadmap data)                  | —                               |
| `FIZZY_ACCOUNT_SLUG`                     | Fizzy account slug                                                          | `1`                             |
| `FIZZY_BOARD_ID`                         | Fizzy board id                                                              | `03fiomkit5oknquymk0ooi26m`     |
| `FIZZY_BASE_URL`                         | Fizzy base URL                                                              | `https://tasks.xian.technology` |
| `FIZZY_EXCLUDE_TAGS`                     | Comma-separated, case-insensitive tags to hide from the roadmap             | —                               |
| `CONTACT_EMAIL_TO`                       | Recipient for contact-form submissions                                      | `info@xian.technology`          |
| `CONTACT_EMAIL_FROM`                     | From address for outgoing contact mail                                      | `SMTP_USERNAME` or recipient    |
| `SMTP_HOST`                              | SMTP host (required to send contact mail)                                   | —                               |
| `SMTP_PORT`                              | SMTP port                                                                   | `587`                           |
| `SMTP_USERNAME`, `SMTP_PASSWORD`         | SMTP credentials (password required if username is set)                     | —                               |
| `SMTP_USE_TLS`                           | Require STARTTLS                                                            | `true`                          |
| `SMTP_USE_SSL`                           | Use SMTPS                                                                   | `false`                         |
| `CONTACT_SUBMISSION_COOLDOWN_SECONDS`    | Pause the browser shows after a message is sent                             | `30`                            |
| `CONTACT_RATE_PER_CLIENT`                | Server-side contact submissions allowed per client address per window       | `3`                             |
| `CONTACT_RATE_PER_CLIENT_WINDOW_SECONDS` | Window for the per-client contact limit                                     | `600`                           |
| `CONTACT_RATE_GLOBAL`                    | Server-side contact submissions allowed across all clients per window       | `30`                            |
| `CONTACT_RATE_GLOBAL_WINDOW_SECONDS`     | Window for the global contact limit                                         | `3600`                          |
| `CONTACT_TRUSTED_PROXY_HOPS`             | Reverse proxies in front of the server; selects the client address from `X-Forwarded-For` | `0`               |

Non-finite rate-limit values use the listed defaults. An invalid contact
cooldown uses the default of 30 seconds. Roadmap data is cached for a minute;
failed loads are not cached.

## Reverse Proxy Notes

- Forward every path to the server port. No websockets are involved.
- Pass `Host: xian.technology` and `X-Forwarded-Proto: https`, and append the
  client to `X-Forwarded-For`. Astro rejects cross-site form posts by
  comparing the browser's `Origin` with the request URL, and it only builds
  that URL from these headers for the domains in `security.allowedDomains`
  (`astro.config.mjs`). A deployment on another domain must be added there,
  or contact posts fail with 403.
- Set `CONTACT_TRUSTED_PROXY_HOPS` to the number of proxies (normally `1`),
  so the contact limit keys on the address your proxy appended. For allowed
  domains Astro reports the left-most `X-Forwarded-For` entry, which clients
  can write, as the client address.
- A Content Security Policy needs `'wasm-unsafe-eval'` in `script-src` for the
  lab, a hash of the inline theme script in `src/layouts/Layout.astro` (or
  `'unsafe-inline'`), and `'unsafe-inline'` in `style-src` for the inline
  layout variables. `'unsafe-eval'` is not needed.
- `src/layouts/Layout.astro` renders the canonical address and social preview
  of every page that has a description.

## Key Directories

- `src/pages/` — one file per route; `roadmap.astro`, `contact.astro` and
  `download/[wallet].ts` set
  `prerender = false`.
- `src/sections/` — the homepage sections.
- `src/components/` — shared markup: header, footer, agent view, code blocks,
  the Xian mark, icons.
- `src/layouts/Layout.astro` — the page shell and head tags.
- `src/data.ts` — all site content; `src/icons.ts` — the Lucide icons in use.
- `src/lib/` — build-time syntax highlighting and the contact rules shared by
  the browser and the server.
- `src/server/` — the Fizzy client, roadmap board, contact handling, rate
  limiter, SMTP delivery and environment settings.
- `src/scripts/`, `src/styles/` — bundled client script and CSS.
- `public/` — files served as-is: `vm/` (the pinned WebAssembly VM and its
  notices), `js/lab/` (the lab, unbundled so the VM keeps stable URLs),
  `fonts/`, `team/`, `llms.txt`, favicons.
- `tests/` — Vitest suite. It renders every page, runs the displayed contracts
  in the browser VM and covers the server modules.
- `scripts/sync-vm.mjs` — copies the locked npm VM into `public/vm/`.

## Updating the homepage VM

The site serves a checked-in copy of the published VM, so a build needs no
separate VM installation. To update the lab, choose the release that matches
the target node. This example uses 0.3.3.

```bash
npm install --save-dev --save-exact @xian-tech/vm@0.3.3
npm run sync:vm
npm test
```

Commit the npm manifest, lockfile and refreshed files under `public/vm/`
together. CI checks the JavaScript bindings, WebAssembly binary, license
and notices against the locked npm archive.

## Validation

```bash
npm ci
npm run check      # astro check (TypeScript)
npm test           # vitest
npm run build
```

Fizzy pagination and redirects must stay on the configured HTTP(S) origin
(scheme, host and port); URL credentials are rejected. Pagination rejects
repeated URLs and stops at 100 pages. Relative next-page links resolve against
the page that answered. These failures show the roadmap's fallback.

## Requirements

- Node.js ≥ 22.23.4 (CI uses Node.js 24)
- npm

## Related Docs

- [`../xian-docs-web/README.md`](../xian-docs-web/README.md) — public developer documentation site
- [`src/README.md`](src/README.md) — source layout
