import { readFileSync } from "node:fs";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { beforeAll, describe, expect, it } from "vitest";
import { AGENT_RESOURCES, PROJECTS, projectUrl } from "../src/data";
import { EMAIL_PATTERN } from "../src/lib/contact-rules";
import { tokens } from "../src/lib/highlight";
import NotFound from "../src/pages/404.astro";
import About from "../src/pages/about.astro";
import Contact from "../src/pages/contact.astro";
import Home from "../src/pages/index.astro";
import Roadmap from "../src/pages/roadmap.astro";

const GUIDE = readFileSync("public/llms.txt", "utf8");
const PAGES = { "/": Home, "/about": About, "/roadmap": Roadmap, "/contact": Contact, "/404": NotFound };

let html: Record<string, string>;

beforeAll(async () => {
  const container = await AstroContainer.create();
  html = Object.fromEntries(await Promise.all(Object.entries(PAGES).map(async ([route, page]) =>
    [route, await container.renderToString(page, { request: new Request(`http://localhost${route}`) })])));
});

describe("pages", () => {
  it.each(Object.keys(PAGES))("%s has one main landmark between header and footer", route => {
    const tags = [...html[route]!.matchAll(/<(header|main|footer)[\s>]/g)].map(match => match[1]);
    expect(tags.filter(tag => tag === "main")).toHaveLength(1);
    expect(tags.indexOf("header")).toBeLessThan(tags.indexOf("main"));
    expect(tags.indexOf("main")).toBeLessThan(tags.lastIndexOf("footer"));
  });

  it("links every project on its subdomain, on the page and in llms.txt", () => {
    expect(Object.fromEntries(PROJECTS.map(project => [project.name, project.host]))).toEqual({
      DEX: "dex", Playground: "playground", IDE: "ide", Explorer: "explorer",
      "Contracting Hub": "hub", Governance: "governance", Map: "map", NFT: "nft",
    });
    for (const project of PROJECTS) {
      expect(html["/"]).toContain(`href="${projectUrl(project)}"`);
      expect(GUIDE).toContain(projectUrl(project));
    }
  });

  it("keeps the agent guide in step with the page", () => {
    for (const resource of AGENT_RESOURCES) if (resource.href.startsWith("http")) expect(GUIDE).toContain(resource.href);
    expect(GUIDE.toLowerCase()).toContain("no public testnet or mainnet");
  });

  it("shows the roadmap fallback without a Fizzy token", () => {
    expect(html["/roadmap"]).toContain("The roadmap is unavailable right now.");
  });

  it("renders the contact form fields", () => {
    for (const name of ["name", "email", "organization", "topic", "message"]) expect(html["/contact"]).toContain(`name="${name}"`);
    expect(html["/contact"]).toContain(`pattern="${EMAIL_PATTERN.source}"`);
  });
});

describe("highlighter", () => {
  it("marks Python and shell", () => {
    const python = tokens('@export\ndef go(n: int = 1):  # hi\n    return "x"');
    expect(Object.fromEntries(python.filter(([kind]) => kind))).toEqual({
      decorator: "@export", keyword: "return", function: "go", builtin: "int", number: "1", comment: "# hi", string: '"x"',
    });
    expect(python.map(([, text]) => text).join("")).toMatch(/^@export\ndef go/);
    expect(tokens("uv run xian --home ./a", "shell")).toContainEqual(["flag", "--home"]);
    // Plain text around and between tokens is kept, with no empty fragments.
    expect(tokens('"a"# b')).toEqual([["string", '"a"'], ["comment", "# b"]]);
    expect(tokens("x = f(1) + y")).toEqual([["", "x = "], ["function", "f"], ["", "("], ["number", "1"], ["", ") + y"]]);
  });
});
