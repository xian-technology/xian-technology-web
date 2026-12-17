# Repository Guidelines

## Project Structure & Module Organization
- `xian_tech/xian_tech.py` is the app entrypoint and route registry.
- `xian_tech/pages/` contains route modules; each page should expose a `*_page` factory.
- `xian_tech/sections/` holds the homepage sections; `xian_tech/components/` holds shared UI (layout, code blocks, the Xian mark, links).
- `xian_tech/state/app.py` contains the roadmap and contact-form state.
- `xian_tech/data.py` stores all site content and navigation metadata.
- `assets/` serves static files (`css/site.css`, `js/site.js`, `js/hero.mjs`, `js/lab/`, the WebAssembly VM in `vm/`, fonts, team photos, `llms.txt`).
- Root config lives in `pyproject.toml`, `rxconfig.py`, and `README.md`.

## Build, Test, and Development Commands
Use uv for all Python commands:

```bash
uv sync
uv run reflex run
uv run reflex run --env dev
uv run reflex run --env prod --single-port --frontend-port 8001 --backend-port 8001
uv run reflex export --frontend-only
uv run python -m compileall xian_tech
uv run pytest
```

- To refresh the self-hosted VM, pin the npm package as described in the README
  and run `npm run sync:vm`. Keep the VM files and npm lockfile together.
- `reflex run` starts local development.
- `--env dev` uses Vite-style frontend development flow.
- `export --frontend-only` builds static assets and helps debug frontend build issues.

## Coding Style & Naming Conventions
- Target Python 3.14 with 4-space indentation and PEP 8 style.
- Use `snake_case` for modules/functions, `PascalCase` for classes, and descriptive route/page names.
- Keep shared UI in `xian_tech/components/` instead of duplicating page markup.
- Keep content/config data centralized in `xian_tech/data.py` when practical.

## Testing Guidelines
- Place tests under `tests/` using `test_*.py` naming.
- Add focused tests for state logic and API helpers (`fizzy_api.py`, `contact_email.py`).
- `tests/test_lab.py` runs every contract the homepage displays through the browser VM with Node.js; keep it passing when editing those snippets.
- Before opening a PR, run syntax and tests, then smoke-test key pages (`/`, `/roadmap`, `/contact`).

## Commit & Pull Request Guidelines
- Recent history favors short, imperative subjects; optional conventional prefixes are used (example: `fix: add Message-ID header to contact form emails`).
- Keep commits scoped to one change and explain non-obvious behavior in the body.
- PRs should include: purpose, affected routes/modules, config/env changes, and screenshots for UI updates.
- Link the related issue/task when available and list local verification commands run.

## Security & Configuration Tips
- Never commit `.env` or credentials (`FIZZY_TOKEN`, SMTP secrets).
- Validate fallback behavior when optional environment variables are missing.

## NO GAMBIARRA POLICY - ASK FOR FEEDBACK INSTEAD
Due to the difficulty of implementing this codebase, we must strive to keep the code high quality, clean, modular, simple and functional - more like an Agda codebase, less like a C codebase. Gambiarras, hacks and duct taping must be COMPLETELY AVOIDED, in favor of robust, simple and general solutions.

In some cases, you will be asked to perform a seemingly impossible task, either because it is (and the user is unaware), or because you don't grasp how to do it properly. In these cases, DO NOT ATTEMPT TO IMPLEMENT A HALF-BAKED SOLUTION JUST TO SATISFY THE USER'S REQUEST. If the task seems too hard, be honest that you couldn't solve it in the proper way, leave the code unchanged, explain the situation to the user and ask for further feedback and clarifications.

The user is a domain expert that will be able to assist you in these cases.

## Shared Agent Practices
- Keep changes clean, modular, and professional. Prefer small, cohesive modules, clear naming, explicit boundaries, and tests over quick patches.
- When code behavior, public APIs, user workflows, operator workflows, or configuration semantics change, check whether `../xian-docs-web` needs corresponding documentation updates. If this repo is `xian-docs-web`, update the relevant published docs in place. Write durable user/developer documentation, not a changelog entry.
- Follow `../xian-meta/docs/CODE_GRAPH_WORKFLOW.md` for graph freshness and source verification. Before relying on graph results, run `python3 ../xian-meta/scripts/graphify_workspace.py status --repo xian-technology-web` and refresh that repo if stale.
- For codebase questions, use the local graph first when `graphify-out/graph.json` exists: run `graphify query "<question>"`; use `graphify affected "<symbol>" --depth 1` for direct dependents, larger depths for transitive impact, and `graphify path "<A>" "<B>" --directed` for call paths and `graphify explain "<concept>"` for focused concepts.
- Dirty `graphify-out/` files are expected after hooks or incremental updates and are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- Use `graphify-out/wiki/index.md` for broad navigation when it exists. Read `graphify-out/GRAPH_REPORT.md` only for broad architecture review or when query/path/explain do not surface enough context.
- For any non-trivial code change, update the local graph before final verification when `graphify-out/graph.json` exists. Run `python3 ../xian-meta/scripts/graphify_workspace.py refresh --repo xian-technology-web` from the repo root; use `--force` only for inspected, intentional shrinkage.
- After updating the graph, check cross-repo impact before finishing: use `graphify affected`, inspect returned source locations, and search affected sibling repos. A missing edge or truncated result does not prove there are no other consumers.
- If graphify or dependency analysis shows affected sibling repos, update those repos in the same change when the impact is real and the fix is in scope.
- Treat `graphify-out/` as a generated local artifact. Do not commit it.
