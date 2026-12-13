# xian_tech

## Purpose

This package is the Reflex application behind the public Xian Technology
website: page definitions, homepage sections, shared components, site state,
and the contact / roadmap integrations.

## Contents

- `xian_tech.py` — app assembly, head tags and routing.
- `pages/` — one module per route: home, about, roadmap, contact, not found.
- `sections/` — homepage sections: `intro.py` (hero, facts, reasons),
  `develop.py` (Python, live lab, execution path, build steps) and
  `network.py` (ecosystem, agents, FAQ, closing).
- `components/` — `layout.py` (header, agent view, footer), `code.py`
  (static syntax highlighting), `mark.py` (the Xian mark and seal) and
  `link.py` (page and static-file links).
- `state/` — Reflex state for the roadmap board and the contact form.
- `fizzy_api.py` — Fizzy roadmap client behind the public roadmap view.
- `contact_email.py` — SMTP contact-form delivery.
- `data.py` — every piece of site content.

## Notes

- This is the brand site; developer documentation belongs in
  `xian-docs-web`, not in these pages.
- Keep `assets/llms.txt` in step with `data.py`; the tests compare them.
- Home-page social metadata comes from `data.py` and the route registration
  in `xian_tech.py`; deployment routing is described in the root README.

## Next

- Start with `xian_tech.py`, then `pages/home.py` and the sections it lists.
