# src

## Purpose

The Astro source of the public Xian Technology website: routes, homepage
sections, shared components, content, and the server modules behind the
roadmap and the contact form.

## Contents

- `pages/` — one file per route: home, use (wallets), build (developers),
  about, roadmap, contact, 404, the sitemap and the wallet downloads.
  Roadmap, contact and the downloads run on request; the rest are prerendered.
- `sections/` — the homepage sections in page order: hero, paths, facts, reasons,
  Python, lab, architecture, build steps, ecosystem, agents, FAQ, closing.
- `components/` — header, footer, agent view, code blocks with static
  highlighting, project and wallet cards, the Xian mark and seal, icons and form fields.
- `layouts/Layout.astro` — the page shell: head tags, theme script, header,
  footer and the client script.
- `assets/social-preview.png` — the picture of shared links; the build puts a hash in its name, so a new one gets a new address.
- `data.ts` — every piece of site content; `icons.ts` — the icons in use.
- `lib/` — syntax highlighting and the contact rules shared by browser and
  server.
- `server/` — `fizzy.ts` (Fizzy API client), `roadmap.ts` (board layout and
  cache), `contact.ts` (one submission), `releases.ts` (latest wallet release), `rate-limit.ts`, `mail.ts` (SMTP),
  `settings.ts` (environment parsing) and `runtime.ts` (wiring).
- `scripts/` — `site.js` (interactions, theme, reveals) and `hero.mjs` (the
  hero canvas). The lab lives unbundled in `../public/js/lab/`.
- `styles/` — `reset.css` (Tailwind's preflight) and `site.css`.

## Notes

- This is the brand site; developer documentation belongs in
  `xian-docs-web`, not in these pages.
- Keep `../public/llms.txt` in step with `data.ts`; the tests compare them.
- `../docs/HOSTING.md` describes deployment and proxy requirements.

## Next

- Start with `pages/index.astro` and the sections it lists, then
  `layouts/Layout.astro`.
