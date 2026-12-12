# xian-technology-web

`xian-technology-web` is the public marketing and information website for
Xian Technology. It is a Reflex app that ships the public site, the
content-driven introduction to the Xian stack, the contact form, and the
Fizzy-backed roadmap view.

This repo is the *brand site*, not the documentation. Developer
documentation lives in [`xian-docs-web`](../xian-docs-web).

## Public entry points

The homepage introduces Xian through local contract development. Its counter
and switch run in the browser on an in-memory Xian VM. The first run downloads
the bundled WebAssembly module. Editing, resetting or switching examples discards
the worker and its state. Source code stays in the browser. The demo sends no
transactions to a network.

- See `assets/vm/README.txt` for the runtime version and refresh process.
  Use Node.js to run the VM tests with `uv run pytest tests/test_lab.py`.
- Allow same-origin workers and serve `.mjs` as JavaScript and `.wasm` as
  WebAssembly.

- Edit the project directory and developer links in `xian_tech/data.py`.
  The project hosts are planned destinations. Keep availability language
  aligned with the workspace launch status.
- Keep `assets/llms.txt` accessible as plain text at the site root for agents.
  The homepage links it as a document to bypass client-side route handling.
- Site search filters the prebuilt page index in the browser. Use Cmd/Ctrl+K
  to open it. Contact delivery and live roadmap data need the Reflex backend.
- `assets/brand/` contains the rendered Xian mark, the three layers and a
  network node. Motion can be paused and respects reduced-motion preferences.
  Geist and Instrument Serif are self-hosted with licenses in `assets/fonts/`.

## Site Flow

```mermaid
flowchart LR
  Visitor["Site visitor"] --> Reflex["Reflex app"]
  Reflex --> StaticContent["Static brand content"]
  StaticContent --> VM["In-browser Xian VM on demand"]
  Reflex --> Roadmap["Fizzy roadmap client"]
  Reflex --> Contact["SMTP contact form"]
  Roadmap --> Fizzy["Fizzy API"]
  Contact --> Mail["Outgoing mail"]
  Docs["xian-docs-web"] -. developer docs .-> Visitor
```

## Quick Start

```bash
uv sync
uv run reflex run                         # local dev
```

Production (single-port — recommended behind a reverse proxy):

```bash
uv run reflex run --env prod --single-port \
  --frontend-port 8001 --backend-port 8001
```

Production (split-port):

```bash
uv run reflex run --env prod
```

The runtime is configured in `rxconfig.py`. Set deployment URLs and ports
explicitly for the hosting environment and place production services behind
an HTTPS reverse proxy.

## Principles

- **Brand site, not docs.** Public developer documentation belongs in
  `xian-docs-web`. This repo is for marketing, the public landing
  surface, the contact form, and the public roadmap view.
- **Explicit runtime configuration.** Hosting URLs, ports, and reverse-proxy
  behavior belong to the deployment configuration.
- **Live data is optional.** The Fizzy-backed roadmap board loads from
  the Fizzy API when `FIZZY_TOKEN` is configured; without it the page
  still renders, just without live items.
- **No analytics-only build paths.** All public surfaces are usable
  without third-party tracking enabled.
- **Tailwind v4 + Reflex.** Styling uses the Reflex Tailwind v4 plugin
  configured in `rxconfig.py`.

## Configuration

Local development loads `.env` through `dotenv` in
`xian_tech/state/app.py`. These settings are only needed for live data and
contact-form delivery; the static site renders without them.

| Variable                                | Purpose                                                                     | Default                        |
| --------------------------------------- | --------------------------------------------------------------------------- | ------------------------------ |
| `FIZZY_TOKEN`                           | Read-only Fizzy API token (required for live roadmap data)                  | —                              |
| `FIZZY_ACCOUNT_SLUG`                    | Fizzy account slug                                                          | `1`                            |
| `FIZZY_BOARD_ID`                        | Fizzy board id                                                              | `03fiomkit5oknquymk0ooi26m`    |
| `FIZZY_BASE_URL`                        | Fizzy base URL                                                              | `https://tasks.xian.technology`|
| `FIZZY_EXCLUDE_TAGS`                    | Comma-separated, case-insensitive tags to hide from the roadmap             | —                              |
| `CONTACT_EMAIL_TO`                      | Recipient for contact-form submissions                                      | `info@xian.technology`         |
| `CONTACT_EMAIL_FROM`                    | From address for outgoing contact mail                                      | `SMTP_USERNAME` or recipient   |
| `SMTP_HOST`                             | SMTP host (required to send contact mail)                                   | —                              |
| `SMTP_PORT`                             | SMTP port                                                                   | `587`                          |
| `SMTP_USERNAME`, `SMTP_PASSWORD`        | SMTP credentials (password required if username is set)                     | —                              |
| `SMTP_USE_TLS`                          | Enable STARTTLS                                                             | `true`                         |
| `SMTP_USE_SSL`                          | Enable SMTPS                                                                | `false`                        |
| `CONTACT_SUBMISSION_COOLDOWN_SECONDS`   | Per-session contact-form throttle                                           | `30`                           |
| `CONTACT_RATE_PER_CLIENT`               | Server-side contact submissions allowed per client address per window       | `3`                            |
| `CONTACT_RATE_PER_CLIENT_WINDOW_SECONDS` | Window for the per-client contact limit                                     | `600`                          |
| `CONTACT_RATE_GLOBAL`                   | Server-side contact submissions allowed across all clients per window       | `30`                           |
| `CONTACT_RATE_GLOBAL_WINDOW_SECONDS`    | Window for the global contact limit                                         | `3600`                         |
| `CONTACT_TRUSTED_PROXY_HOPS`            | Reverse proxies in front of the app; selects the client address from `X-Forwarded-For` (0 = socket peer) | `0`                            |

Non-finite rate-limit values use the listed defaults. An invalid contact
cooldown uses the default of 30 seconds.

`rxconfig.py` exposes:

- `app_name="xian_tech"`
- `plugins=[RadixThemesPlugin, SitemapPlugin, TailwindV4Plugin]`

## Key Directories

- `xian_tech/` — Reflex app:
  - `xian_tech.py` — app entry and route registration.
  - `pages/`, `components/` — page components and reusable UI.
  - `state/` — UI / page state machines.
  - `data.py` — static page content.
  - `fizzy_api.py` — Fizzy API client for the roadmap.
  - `contact_email.py` — SMTP-backed contact-form delivery.
  - `search.py` — site search.
  - `theme.py` — design tokens.
- `assets/` — static assets served by Reflex.
- `rxconfig.py` — Reflex runtime configuration.
- `pyproject.toml`, `uv.lock` — uv dependency configuration.
- `reflex-guide.md` — Reflex-specific notes for contributors.

## Validation

```bash
uv sync
uv run python -m compileall xian_tech
uv run pytest
uv run reflex export --frontend-only
```

## Reverse Proxy Notes

- **Single-port mode** — forward every path (including `/_event`) to the
  chosen port and enable websocket headers
  (`proxy_http_version 1.1`, `Upgrade`, `Connection "upgrade"`).
- **Split-port mode** — `/` to port 3000, `/_event` and `/sessions` to
  port 8000 with the same websocket headers.
- The CSP must include `'unsafe-eval'` in `script-src`. Reflex bundles
  rely on `new Function`; blocking it breaks hydration.
- Home-page social preview metadata is defined in `xian_tech/data.py` and
  registered in `xian_tech/xian_tech.py`.

## Requirements

- Python 3.14
- uv
- Node.js ≥ 18 or Bun ≥ 1.1 (Reflex builds the frontend)
- A compiler toolchain for transitive native dependencies

## Related Docs

- [`../xian-docs-web/README.md`](../xian-docs-web/README.md) — public developer documentation site
- [`reflex-guide.md`](reflex-guide.md) — Reflex-specific contributor notes

Fizzy pagination and redirects must stay on the configured HTTP(S) origin
(scheme, host and port); URL credentials are rejected. Pagination rejects
repeated URLs and stops at 100 pages. Relative next-page links resolve against
the current page. These failures use the roadmap’s existing load-error flow.
