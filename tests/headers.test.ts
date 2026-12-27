import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import config from "../astro.config.mjs";

const layout = readFileSync("src/layouts/Layout.astro", "utf8");
const nginx = readFileSync("docs/nginx.conf", "utf8");

it("the headers allow the page's own scripts and nothing else", () => {
  const policy = /^add_header Content-Security-Policy "(.+)" always;$/m.exec(nginx)?.[1]?.split("; ");
  const hashes = [...layout.matchAll(/<script is:inline>([\s\S]*?)<\/script>/g)]
    .map(([, script]) => `'sha256-${createHash("sha256").update(script!).digest("base64")}'`);
  expect(policy).toContain(["script-src 'self' 'wasm-unsafe-eval'", ...hashes].join(" "));
  expect(policy).toContain("frame-ancestors 'none'");
});

it("no other script is written into a page, where the headers would block it", () => {
  expect(config.vite?.build?.assetsInlineLimit).toBe(0);
});
