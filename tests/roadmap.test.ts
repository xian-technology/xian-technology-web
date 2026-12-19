import { describe, expect, it, vi } from "vitest";
import { buildUrl, getPaginated, MAX_PAGES, sameOrigin, type Client, type Fetch } from "../src/server/fizzy";
import { arrange, cached, loadBoard, parseBool, tagNames } from "../src/server/roadmap";
import { fizzySettings } from "../src/server/settings";

type Reply = { status?: number; body?: unknown; headers?: Record<string, string> };

/** A fake Fizzy server: answers each URL from `routes`, and records every request. */
function server(routes: Record<string, Reply | ((url: string) => Reply)>) {
  const calls: { url: string; auth: string | null }[] = [];
  const fetcher: Fetch = async (url, init) => {
    calls.push({ url, auth: new Headers(init.headers).get("authorization") });
    const route = routes[url];
    if (!route) throw new Error(`unexpected request to ${url}`);
    const reply = typeof route === "function" ? route(url) : route;
    const body = reply.body === undefined ? "" : JSON.stringify(reply.body);
    return new Response(body, { status: reply.status ?? 200, headers: reply.headers });
  };
  return { calls, fetcher };
}

const client = (fetcher: Fetch): Client => ({ baseUrl: "https://tasks.example", accountSlug: "1", token: "secret", fetch: fetcher });

describe("Fizzy client", () => {
  it("refuses a pagination link to another origin before sending the token", async () => {
    const { calls, fetcher } = server({
      "https://tasks.example/1/cards": { body: [{ id: 1 }], headers: { Link: '<https://other.example/cards>; rel="next"' } },
    });
    await expect(getPaginated(client(fetcher), "/cards")).rejects.toThrow(/origin/);
    expect(calls.map(call => call.url)).toEqual(["https://tasks.example/1/cards"]);
  });

  it("stops a pagination cycle before repeating a request", async () => {
    const { calls, fetcher } = server({
      "https://tasks.example/1/cards": { body: [{ id: 1 }], headers: { Link: '<https://tasks.example/1/cards>; rel="next"' } },
    });
    await expect(getPaginated(client(fetcher), "/cards")).rejects.toThrow(/cycle/);
    expect(calls).toHaveLength(1);
  });

  it("follows same-origin redirects with the token and refuses others", async () => {
    const away = server({ "https://tasks.example/1/cards": { status: 302, headers: { Location: "https://other.example/cards" } } });
    await expect(getPaginated(client(away.fetcher), "/cards")).rejects.toThrow(/origin/);
    expect(away.calls).toHaveLength(1);

    const home = server({
      "https://tasks.example/1/cards": { status: 302, headers: { Location: "/next" } },
      "https://tasks.example/next": { body: [{ id: 7 }] },
    });
    expect(await getPaginated(client(home.fetcher), "/cards")).toEqual([{ id: 7 }]);
    expect(home.calls.map(call => call.auth)).toEqual(["Bearer secret", "Bearer secret"]);
  });

  it("resolves relative next links against the URL that answered", async () => {
    const { calls, fetcher } = server({
      "https://tasks.example/1/cards": { status: 301, headers: { Location: "https://tasks.example/1/board/cards" } },
      "https://tasks.example/1/board/cards": { body: [{ id: 1 }], headers: { link: '<?page=2>; rel="next"' } },
      "https://tasks.example/1/board/cards?page=2": { body: [{ id: 2 }] },
    });
    expect(await getPaginated(client(fetcher), "/cards")).toEqual([{ id: 1 }, { id: 2 }]);
    expect(calls.map(call => call.url)).toEqual([
      "https://tasks.example/1/cards", "https://tasks.example/1/board/cards", "https://tasks.example/1/board/cards?page=2",
    ]);
  });

  it("stops at the page limit on endless distinct links", async () => {
    let page = 1;
    const fetcher = vi.fn<Fetch>(async () => new Response("[]", { headers: { Link: `<?page=${++page}>; rel="next"` } }));
    await expect(getPaginated(client(fetcher), "/cards")).rejects.toThrow(/page limit/);
    expect(fetcher).toHaveBeenCalledTimes(MAX_PAGES);
  });

  it("reports network failures and endless redirects", async () => {
    const down: Fetch = async () => { throw new Error("connect ECONNREFUSED"); };
    await expect(getPaginated(client(down), "/cards")).rejects.toThrow("Fizzy API request failed: connect ECONNREFUSED");
    const loop = server({ "https://tasks.example/1/cards": { status: 302, headers: { Location: "/1/cards" } } });
    await expect(getPaginated(client(loop.fetcher), "/cards")).rejects.toThrow("redirected too many times");
    expect(loop.calls).toHaveLength(6);
  });

  it("builds account URLs from relative and absolute paths", () => {
    expect(buildUrl("https://tasks.example/", "1", "cards")).toBe("https://tasks.example/1/cards");
    expect(buildUrl("https://tasks.example", "1", "/1/cards")).toBe("https://tasks.example/1/cards");
    expect(buildUrl("https://tasks.example", "", "/cards")).toBe("https://tasks.example/cards");
    expect(buildUrl("https://tasks.example", "1", "https://tasks.example/x")).toBe("https://tasks.example/x");
  });

  it("stops without a next link and keeps only objects", async () => {
    const { fetcher } = server({
      "https://tasks.example/1/cards": { body: [1, null, [2], "x", { id: 1 }], headers: { Link: '<?page=0>; rel="prev"' } },
    });
    expect(await getPaginated(client(fetcher), "/cards")).toEqual([{ id: 1 }]);
  });

  it("follows redirects only for 3xx responses with a location", async () => {
    const routes = (status: number) => server({
      "https://tasks.example/1/cards": { status, body: [{ id: "first" }], headers: { Location: "/moved" } },
      "https://tasks.example/moved": { body: [{ id: "moved" }] },
    });
    expect(await getPaginated(client(routes(300).fetcher), "/cards")).toEqual([{ id: "moved" }]);
    expect(await getPaginated(client(routes(200).fetcher), "/cards")).toEqual([{ id: "first" }]);
    await expect(getPaginated(client(routes(400).fetcher), "/cards")).rejects.toThrow("Fizzy API error 400");
  });

  it("reports API errors with the status", async () => {
    const { fetcher } = server({ "https://tasks.example/1/cards": { status: 401, body: { error: "nope" } } });
    await expect(getPaginated(client(fetcher), "/cards")).rejects.toThrow('Fizzy API error 401: {"error":"nope"}');
  });

  it.each(["http://tasks.example/cards", "https://tasks.example:444/cards"])("refuses another origin: %s", url =>
    expect(() => sameOrigin("https://tasks.example", url)).toThrow("must stay on the configured origin"));

  it.each(["https://user@tasks.example/cards", "https://:secret@tasks.example/cards", "file:///tmp/cards", "not a url"])(
    "refuses credentials and other schemes: %s", url =>
      expect(() => sameOrigin("https://tasks.example", url)).toThrow("HTTP(S) origin without credentials"));
});

describe("roadmap board", () => {
  it("reads loose booleans and tags", () => {
    expect([true, 1, "yes", " On "].map(parseBool)).toEqual([true, true, true, true]);
    expect([false, 0, "no", "", null, undefined].map(parseBool)).toEqual([false, false, false, false, false, false]);
    expect(parseBool("archived")).toBe(true); // any other text counts as set, like Python's bool()
    expect(tagNames([{ name: " vm " }, { name: "" }])).toEqual(["vm"]);
    expect(tagNames([{ name: "zk" }, "vm", null])).toEqual(["zk", "vm"]);
    expect(tagNames("  ")).toEqual([]);
    expect(tagNames(["a", " b "])).toEqual(["a", "b"]);
    expect(tagNames("solo")).toEqual(["solo"]);
    expect(tagNames(null)).toEqual([]);
  });

  it("arranges cards into renamed columns with untriaged work first", () => {
    const columns = [
      { id: "c2", name: "Working on", position: 2 },
      { id: "c1", name: "Specification", position: 1 },
      { id: "c3", name: "Testing", position: 3 },
    ];
    const open = [
      { id: "a", number: 3, title: "Third", column_id: "c1" },
      { id: "b", number: 1, title: "First", column: { id: "c1" } },
      { id: "c", number: 2, title: "Loose" },
      { id: "d", number: 4, title: "Elsewhere", board: { id: "other" } },
      { id: "e", number: 5, title: "Secret", tags: [{ name: "Internal" }], column_id: "c2" },
      { id: "f", number: 6, title: "Shipped", closed: "true" },
    ];
    const closed = [{ id: "f", number: 6, title: "Shipped" }, { id: "g", number: 0, title: "Earlier", board_id: "board" }];
    const board = arrange(columns, open, closed, "board", new Set(["internal"]));
    expect(board.columns.map(column => [column.name, column.cards.map(card => card.id)])).toEqual([
      ["Investigate", ["c"]], ["Design", ["b", "a"]], ["Execute", []], ["Validate", []],
    ]);
    expect(board.done.map(card => card.id)).toEqual(["g", "f"]);
  });

  it("orders columns by position, unpositioned last, and cards by number", () => {
    const columns = [{ id: "x", name: "Loose" }, { id: "b", name: "B", position: 2 }, { id: "a", name: "A", position: 1 }];
    const open = [{ id: "one", number: 1, column_id: "a" }, { id: "none", column_id: "a" }];
    const board = arrange(columns, open, [], "board", new Set());
    expect(board.columns.map(column => column.name)).toEqual(["Investigate", "A", "B", "Loose"]);
    expect(board.columns[1]!.cards.map(card => [card.id, card.number])).toEqual([["none", 0], ["one", 1]]);
  });

  it("lists each finished card once, as first seen, and skips cards without an id", () => {
    const open = [{ id: "f", number: 1, title: "Open copy", closed: true }];
    const closed = [{ id: "f", number: 1, title: "Closed copy" }, { number: 2, title: "No id" }];
    expect(arrange([], open, closed, "board", new Set()).done.map(card => card.title)).toEqual(["Open copy"]);
  });

  it("keeps cards without a column out of a column without an id", () => {
    const board = arrange([{ name: "Testing" }], [{ id: "a", number: 1 }], [], "board", new Set());
    expect(board.columns.map(column => [column.name, column.cards.length])).toEqual([["Investigate", 1], ["Validate", 0]]);
  });

  it("needs a token and loads every list from Fizzy", async () => {
    await expect(loadBoard(fizzySettings({}))).rejects.toThrow(/FIZZY_TOKEN/);
    const settings = fizzySettings({ FIZZY_TOKEN: "t", FIZZY_BASE_URL: "https://tasks.example", FIZZY_BOARD_ID: "b" });
    const { fetcher } = server({
      "https://tasks.example/1/boards/b/columns": { body: [{ id: "c", name: "Testing" }] },
      "https://tasks.example/1/cards.json?board_ids%5B%5D=b": { body: [{ id: "x", number: 1, column_id: "c" }] },
      "https://tasks.example/1/cards.json?board_ids%5B%5D=b&indexed_by=closed": { body: [{ id: "y", number: 2 }] },
    });
    const board = await loadBoard(settings, fetcher);
    expect(board.columns[1]).toMatchObject({ name: "Validate", cards: [{ id: "x" }] });
    expect(board.done.map(card => card.id)).toEqual(["y"]);
  });

  it("shares a board for the cache time and retries after a failure", async () => {
    let now = 5000;
    let calls = 0;
    const load = cached(async () => {
      calls += 1;
      if (calls === 1) throw new Error("down");
      return calls;
    }, 1000, () => now);
    await expect(load()).rejects.toThrow("down");
    expect(await load()).toBe(2);
    now = 5999;
    expect(await load()).toBe(2);
    now = 6000;
    expect(await load()).toBe(3);
  });

  it("survives overlapping failed loads", async () => {
    let now = 0;
    const pending: ((error: Error) => void)[] = [];
    const load = cached(() => new Promise<number>((_, reject) => void pending.push(reject)), 1000, () => now);
    const first = load();
    now = 1000;
    const second = load();
    pending[1]!(new Error("second"));
    await expect(second).rejects.toThrow("second");
    pending[0]!(new Error("first"));
    await expect(first).rejects.toThrow("first");
    expect(load()).not.toBe(first);
  });
});
