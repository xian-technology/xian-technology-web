# Repository Guidelines

## Project Structure & Module Organization
- `src/pages/` holds one Astro file per route. Pages are prerendered; only `network.astro`, `network.json.ts`, `roadmap.astro`, `contact.astro` and `download/[wallet].ts` set `prerender = false` and run on request. `use.astro` is for people who want a wallet, `build.astro` for developers.
- `src/sections/` holds the homepage sections; `src/components/` holds shared markup (header, footer, agent view, code blocks, the Xian mark, icons); `src/layouts/Layout.astro` is the page shell.
- `src/data.ts` stores all site content and navigation metadata; `src/icons.ts` lists the Lucide icons in use.
- `src/server/` holds the server-only modules: network reader, Fizzy client, roadmap board, contact handling, wallet release lookup, rate limiter, SMTP delivery and environment settings. `src/server/runtime.ts` is the only module that reads the environment.
- `src/lib/` holds code shared by build, browser and server (syntax highlighting, contact rules).
- `src/scripts/site.js` and `src/styles/` are bundled by Astro. `public/` is served as-is: the WebAssembly VM in `vm/`, the unbundled lab in `js/lab/`, fonts, team photos, favicons and `llms.txt`.
- Root config lives in `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `package.json` and `README.md`.

## Build, Test, and Development Commands
Use npm with the lockfile:

```bash
npm ci
npm run dev        # development server with .env
npm run check      # astro check (TypeScript)
npm test           # vitest
npm run build      # prerendered pages plus the Node server in dist/
npm start          # node dist/server/entry.mjs
```

- Set `ASTRO_TELEMETRY_DISABLED=1` in automation; CI does.
- To refresh the self-hosted VM, pin the npm package as described in the README
  and run `npm run sync:vm`. Keep the VM files and npm lockfile together.

## Coding Style & Naming Conventions
- TypeScript in strict mode for `src/` and the tests; plain JavaScript modules for the browser scripts in `src/scripts/` and `public/js/lab/`.
- Two-space indentation, `camelCase` functions and variables, `PascalCase` components and types, `UPPER_SNAKE_CASE` content constants.
- Keep shared markup in `src/components/` instead of duplicating it across pages and sections.
- Keep content in `src/data.ts`, and keep `public/llms.txt` in step with it; the tests compare them.
- Icons come from `@lucide/astro` through `src/icons.ts`; add new ones there so names stay type-checked.

## Testing Guidelines
- Place tests under `tests/` as `*.test.ts`; tests of the plain JavaScript modules are `*.test.mjs`.
- `tests/pages.test.ts` renders every page through Astro's container API. `tests/lab.test.mjs` runs every contract the homepage displays through the browser VM; keep it passing when editing those snippets.
- Server modules take their dependencies (settings, fetch, mail sender, clock) as arguments; test them with fakes rather than live services.
- Before opening a PR, run the check, tests and build, then smoke-test key pages (`/`, `/network`, `/roadmap`, `/contact`) in the browser, including a contact post.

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
