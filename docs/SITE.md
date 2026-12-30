# Pages and Content

What each part of the website shows and where its content comes from.

The site is a homepage, a page for people who want a wallet, a page for
developers, About, Roadmap, Contact and a 404 page.

- **Homepage** — the hero with the Xian mark drawn from committed blocks, why
  Xian, why Python contracts (an annotated token contract), a live contract
  lab, the execution path, the build workflow, the ecosystem, agent resources
  and FAQ.
- **Paths** — under the hero, visitors choose between `/use` (wallets,
  installation, user apps), `/build` (workflow, tools, builder apps, guides)
  and `/llms.txt` for agents.
- **Wallet downloads** — The browser extension uses its own GitHub release.
  The Android, Windows, macOS and Linux downloads share one lookup of the latest
  stable wallet app release. The server caches each repository’s response for
  ten minutes. Each link requires exactly one asset in the right repository
  and tag. Desktop filenames also have to match the version, architecture and
  format. Missing or ambiguous files and API errors lead to the release page.
  Allow outbound HTTPS to `api.github.com`. Keep the signing notice above the
  downloads up to date if the publisher or notarization status changes.
- **Live lab** — runs the token contract in the browser through the
  published `@xian-tech/vm` npm package (served from `public/vm/`, driven by
  `public/js/lab/`). Execution is local: no signatures, consensus or fees.
- **Agents** — `public/llms.txt` is served as plain text at the site root.
  The header's Human/Agent switch renders it in a dialog.
- **Content** — all copy, links and project hosts live in `src/data.ts`.
  The project hosts (`https://<host>.xian.technology`) run on the test
  network. Keep availability language aligned with the workspace launch
  status.
- **Design** — plain CSS in `src/styles/site.css` (dark and light themes,
  reduced-motion support, crossfades between pages) on top of Tailwind's
  preflight in `src/styles/reset.css`. Archivo and JetBrains Mono are
  self-hosted under the OFL licenses in `public/fonts/`. Behavior is
  progressive: `src/scripts/site.js` starts the hero canvas, the lab and the
  small interactions; every section is readable without JavaScript, and the
  contact form posts without it.

## Live Network

`/network` shows the network behind `XIAN_NODE_URL`. The server reads
`/status`, `/validators`, `/bds_status` and `/blocks` from it, keeps the answer
for a second and shares it between all visitors. The browser asks the site for
`/network.json` every two seconds, never the node. It stops while the page is
hidden or somebody points at a block. If the node is slow or lacks the index,
the page shows a fallback and the token part stays.

The supply, its planned split, the fee split and the starting rules are
`SUPPLY`, `ALLOCATION`, `FEE_TENTHS` and `RULES` in `src/data.ts`. They follow
the mainnet bundle of `xian-configs`, `xian-meta/docs/MAINNET_LAUNCH_PLAN.md`
and the network parameters in `xian-docs-web`. Change them together. The share
of the old holders is open until the snapshot, so the page names no number.

## Roadmap Data

Roadmap data is cached for a minute; failed loads are not cached.

Fizzy pagination and redirects must stay on the configured HTTP(S) origin
(scheme, host and port); URL credentials are rejected. Pagination rejects
repeated URLs and stops at 100 pages. Relative next-page links resolve against
the page that answered. These failures show the roadmap's fallback.
