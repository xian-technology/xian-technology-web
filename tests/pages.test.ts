import { existsSync, readFileSync } from "node:fs";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { beforeAll, describe, expect, it } from "vitest";
import { ALLOCATION, AGENT_RESOURCES, ANDROID_WALLET_DOWNLOAD, BROWSER_WALLET_DOWNLOAD, DEVELOPER_TOOLS, EXPLORER, NAV, PATHS, PROJECTS, projectUrl, TOOLS, WALLETS } from "../src/data";
import { EMAIL_PATTERN } from "../src/lib/contact-rules";
import { tokens } from "../src/lib/highlight";
import NotFound from "../src/pages/404.astro";
import About from "../src/pages/about.astro";
import Build from "../src/pages/build.astro";
import Contact from "../src/pages/contact.astro";
import Home from "../src/pages/index.astro";
import LivePage from "../src/pages/network.astro";
import Roadmap from "../src/pages/roadmap.astro";
import RoadmapColumn from "../src/components/RoadmapColumn.astro";
import { arrange } from "../src/server/roadmap";
import { GET as sitemap } from "../src/pages/sitemap.xml";
import Use from "../src/pages/use.astro";
import { isDownload } from "../src/server/releases";

const GUIDE = readFileSync("public/llms.txt", "utf8");
const PAGES = { "/": Home, "/use": Use, "/build": Build, "/network": LivePage, "/about": About, "/roadmap": Roadmap, "/contact": Contact, "/404": NotFound };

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
      DEX: "dex", Playground: "playground", IDE: "ide", Names: "names",
      "Xian Hub": "hub", Governance: "gov", Map: "map", "NFT platform": "nft", DAO: "dao",
    });
    for (const project of PROJECTS) {
      expect(html["/"]).toContain(`href="${projectUrl(project)}"`);
      expect(GUIDE).toContain(projectUrl(project));
    }
  });

  it("marks every app as open and says that they run on a test network", () => {
    expect(html["/"]!.match(/Open now/g)).toHaveLength(PROJECTS.length);
    expect(html["/"]).toContain("on a test network");
    expect(html["/use"]).toContain("on a test network");
    expect(GUIDE).toContain("The hosted apps run on a test network.");
    expect(Object.values(html).join("") + GUIDE).not.toMatch(/open with the public network|no public (network|testnet)/);
  });

  it("keeps the agent guide in step with the page", () => {
    for (const resource of AGENT_RESOURCES) if (resource.href.startsWith("http")) expect(GUIDE).toContain(resource.href);
    expect(GUIDE).toContain("Mainnet has not started");
  });

  it("sends people, builders and agents to their own page", () => {
    expect(PATHS.map(path => path.href)).toEqual(["/use", "/build", "/llms.txt"]);
    for (const path of PATHS) expect(html["/"]).toContain(`href="${path.href}"`);
    for (const project of PROJECTS) {
      expect(html[project.audience === "user" ? "/use" : "/build"]).toContain(`href="${projectUrl(project)}"`);
    }
    for (const tool of DEVELOPER_TOOLS) expect(html["/build"]).toContain(`href="${tool.href}"`);
  });

  it("keeps the top menu to sections of the homepage", () => {
    for (const { href } of NAV) {
      expect(href).toMatch(/^\/#/);
      expect(html["/"]).toContain(`id="${href.slice(2)}"`);
    }
  });

  it("offers a wallet in the header of every page", () => {
    for (const [route, page] of Object.entries(html)) {
      const header = page.match(/<header class="site-header">.*?<\/header>/s)![0];
      expect(header).toMatch(route === "/use" ? /href="\/use#wallets" class="button small">Get a wallet/ : /href="\/use" class="button small">Get a wallet/);
    }
  });

  it("takes fractions in the lab, written with a dot in every language", () => {
    const field = html["/"]!.match(/<input name="amount"[^>]*>/)![0];
    expect(field).toContain('value="12.5"');
    expect(field).not.toContain('type="number"'); // a browser would write it the visitor's way, as 12,5
    const pattern = new RegExp(`^(?:${field.match(/ pattern="([^"]*)"/)![1]})$`, "v");
    for (const amount of ["12.5", "100", "-5", ".5", "5."]) expect(amount).toMatch(pattern);
    for (const amount of ["12,5", "1.2.3", "1e5", "ten", ".", "-"]) expect(amount).not.toMatch(pattern);
  });

  it("tells agents the address of the MCP server, on the page and in llms.txt", () => {
    for (const text of [html["/"]!, GUIDE]) {
      expect(text).toContain("https://mcp.xian.technology");
      expect(text).not.toMatch(/MCP server runs on your computer|Run the MCP server locally/);
    }
  });

  it("offers every wallet with its guide, on the page and in llms.txt", () => {
    const page = html["/use"]!.replace(/<\/?span[^>]*>/g, ""); // a command is split into words
    for (const wallet of WALLETS) {
      const get = "command" in wallet.get ? [wallet.get.command] : wallet.get.map(link => `href="${link.href}"`);
      for (const part of [`id="${wallet.id}"`, `href="${wallet.guide}"`, ...get]) expect(page).toContain(part);
      expect(TOOLS).toContainEqual({ label: wallet.name, href: `/use#${wallet.id}` });
      expect(GUIDE).toContain(wallet.guide);
      if ("command" in wallet.get) expect(GUIDE).toContain(wallet.get.command);
    }
    for (const path of [BROWSER_WALLET_DOWNLOAD, ANDROID_WALLET_DOWNLOAD]) {
      expect(GUIDE).toContain(`https://xian.technology${path}`);
      expect(isDownload(path.replace("/download/", ""))).toBe(true);
    }
  });

  it("links each desktop format and explains the signing limitations before installation", () => {
    const page = html["/use"]!;
    for (const route of ["windows-wallet", "macos-wallet", "linux-wallet", "linux-wallet-deb"]) {
      expect(page).toContain(`href="/download/${route}"`);
      expect(GUIDE).toContain(`https://xian.technology/download/${route}`);
    }
    // The package opens with a click, the AppImage only once it may run.
    expect(page.indexOf("/download/linux-wallet-deb")).toBeLessThan(page.indexOf('/download/linux-wallet"'));
    expect(page).toMatch(/Windows[^.]*unsigned/);
    expect(page).toMatch(/macOS[^.]*not notarized/);
  });

  it("gives every public page a canonical address, and leaves the 404 page out", async () => {
    const map = await (await sitemap({ site: new URL("https://xian.technology") } as Parameters<typeof sitemap>[0])).text();
    for (const route of Object.keys(PAGES).filter(route => route !== "/404")) {
      const url = `https://xian.technology${route}`;
      expect(html[route]).toContain(`<link rel="canonical" href="${url}"`);
      expect(html[route]).toContain(`<meta property="og:url" content="${url}"`);
      // Services keep the picture of a link by its address, so a new picture needs a new one: the build names it.
      const [, picture] = html[route].match(/property="og:image" content="([^"]+)"/)!;
      expect(picture).toMatch(/^https:\/\/xian\.technology\/.*social-preview/);
      expect(html[route]).toContain(`<meta name="twitter:image" content="${picture}"`);
      expect(existsSync(`public${new URL(picture).pathname}`)).toBe(false);
      expect(map).toContain(`<loc>${url}</loc>`);
    }
    expect(html["/404"]).not.toContain("canonical");
  });

  it("shows roadmap cards without a link, because visitors cannot sign in to Fizzy", async () => {
    const open = [{ id: "a", number: 1, title: "Move old XIAN", url: "https://tasks.example/1/cards/1", tags: ["launch"] }];
    const [column] = arrange([], open, [], "board", new Set()).columns;
    const container = await AstroContainer.create();
    const rendered = await container.renderToString(RoadmapColumn, { props: { ...column } });
    expect(rendered).toContain("Move old XIAN");
    expect(rendered).toContain("launch");
    expect(rendered).not.toContain("<a ");
  });

  it("shows the roadmap fallback without a Fizzy token", () => {
    expect(html["/roadmap"]).toContain("The roadmap is unavailable right now.");
  });

  it("explains the token even when the network does not answer", () => {
    const page = html["/network"]!;
    expect(page).toContain("The live figures are unavailable right now.");
    expect(page).toContain("Mainnet has not started");
    expect(page).toContain("111,111,111 XIAN");
    for (const part of ALLOCATION) for (const { name } of part.holders) expect(page).toContain(name);
    expect(html["/"]).toContain('href="/network"');
    for (const text of [page, html["/"], GUIDE]) expect(text).toContain(EXPLORER);
    expect(GUIDE).toContain("https://xian.technology/network");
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
