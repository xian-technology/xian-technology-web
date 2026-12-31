import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import LiveNetwork from "../src/components/LiveNetwork.astro";
import { ALLOCATION, SUPPLY } from "../src/data";
import { blockLabel, blockUpdate, pulse, validatorLabel } from "../src/lib/network";
import { ageOf, loadNetwork } from "../src/server/network";
import { nodeUrl } from "../src/server/settings";

const HEIGHT = 1200;
const block = (height: number, tx_count = 0) =>
  ({ height, tx_count, block_time_iso: new Date(Date.UTC(2026, 11, 30, 12, 0, height - HEIGHT)).toISOString(), block_hash: "x" });

const answers = (): Record<string, unknown> => ({
  "/status": { result: { node_info: { network: "test-1" } } },
  "/validators": { result: { count: "1", total: "4", validators: [{}] } },
  "/bds_status": { db_status: "ok", indexed: { indexed_tx_count: 51 } },
  "/blocks/limit=48": Array.from({ length: 5 }, (_, i) => block(HEIGHT - i, i === 1 ? 3 : 0)),
});

/** A fake node: plain routes answer JSON, queries answer it in base64. */
function node(routes = answers()) {
  const calls: string[] = [];
  const fetcher = async (address: string) => {
    calls.push(address);
    const url = new URL(address);
    if (url.pathname !== "/abci_query") return Response.json(routes[url.pathname]);
    const answer = routes[JSON.parse(url.searchParams.get("path")!)];
    const value = Buffer.from(JSON.stringify(answer ?? null)).toString("base64");
    return Response.json({ result: { response: answer ? { code: 0, value } : { code: 1, log: "Unknown query path", value: null } } });
  };
  return { calls, fetcher };
}

describe("reading the network", () => {
  it("collects the figures and the newest blocks", async () => {
    const { calls, fetcher } = node();
    const network = await loadNetwork("http://node.example/", fetcher);
    expect(network).toMatchObject({ name: "test-1", validators: 4, transactions: 51, secondsPerBlock: 1 });
    expect(network.blocks[0]).toEqual({ height: HEIGHT, transactions: 0, time: "2026-12-30T12:00:00.000Z" });
    expect(network.blocks.map(({ height }) => height)).toEqual([1200, 1199, 1198, 1197, 1196]);
    expect(calls.every(call => call.startsWith("http://node.example/"))).toBe(true);
  });

  it("measures a fresh chain from the first validator block, excluding the genesis allocation", async () => {
    const genesis = { height: 0, tx_count: 1, block_time_iso: "1970-01-01T00:00:00Z" };
    const read = (...heights: number[]) => loadNetwork("http://node.example", node({
      ...answers(), "/blocks/limit=48": [...heights.map(height => block(height)), genesis],
    }).fetcher);

    const network = await read(2, 1);
    expect(network.secondsPerBlock).toBe(1);
    expect(network.blocks.map(item => item.height)).toEqual([2, 1]);
    expect((await read(1)).secondsPerBlock).toBe(0);
    await expect(read()).rejects.toThrow(/no blocks/);
  });

  it("tells the age of the newest block, also of the only one", async () => {
    const network = await loadNetwork("http://node.example", node({ ...answers(), "/blocks/limit=48": [block(HEIGHT)] }).fetcher);
    expect(network.secondsPerBlock).toBe(0);
    expect(ageOf(network, Date.UTC(2026, 11, 30, 12, 0, 7))).toBe(7);
  });

  it("fails as a whole when the node cannot answer one question", async () => {
    const { "/bds_status": _, ...rest } = answers();
    await expect(loadNetwork("http://node.example", node(rest).fetcher)).rejects.toThrow(/bds_status/);
    await expect(loadNetwork("http://node.example", node({ ...answers(), "/blocks/limit=48": [] }).fetcher)).rejects.toThrow(/no blocks/);
    const refusing = async (url: string) =>
      url.includes("abci") ? Response.json({ result: { response: { code: 1, value: "e30=" } } }) : node().fetcher(url);
    await expect(loadNetwork("http://node.example", refusing)).rejects.toThrow(/does not answer/);
    await expect(loadNetwork("http://node.example", async () => new Response("", { status: 429 }))).rejects.toThrow(/429/);
  });

  it.each([
    ["unavailable index", "/bds_status", { db_status: "error", indexed: { indexed_tx_count: null } }],
    ["missing count", "/bds_status", { db_status: "ok", indexed: { indexed_tx_count: null } }],
    ["contradictory status", "/status", { result: { node_info: { network: "test-1" } }, error: { code: -1 } }],
    ["stale count on outage", "/bds_status", { db_status: "error", indexed: { indexed_tx_count: 7 } }],
    ["negative count", "/bds_status", { db_status: "ok", indexed: { indexed_tx_count: -1 } }],
    ["rounded count", "/bds_status", { db_status: "ok", indexed: { indexed_tx_count: 2 ** 53 } }],
    ["missing validators", "/validators", { result: { total: 0 } }],
    ["wrong validator type", "/validators", { result: { total: true } }],
    ["wrong network type", "/status", { result: { node_info: { network: 1 } } }],
    ["missing network name", "/status", { result: { node_info: { network: "" } } }],
    ["malformed validator count", "/validators", { result: { total: "1.5" } }],
    ["missing timestamp", "/blocks/limit=48", [{ ...block(HEIGHT), block_time_iso: null }]],
    ["missing transaction count", "/blocks/limit=48", [{ ...block(HEIGHT), tx_count: null }]],
    ["gap", "/blocks/limit=48", [block(HEIGHT), block(HEIGHT - 2)]],
    ["duplicate", "/blocks/limit=48", [block(HEIGHT), block(HEIGHT)]],
  ] as const)("keeps %s out of the live figures", async (_, route, reply) => {
    const { fetcher } = node({ ...answers(), [route]: reply });
    await expect(loadNetwork("http://node.example", fetcher)).rejects.toThrow();
  });

  it("asks nobody without an address", async () => {
    const { calls, fetcher } = node();
    await expect(loadNetwork(nodeUrl({}), fetcher)).rejects.toThrow(/XIAN_NODE_URL/);
    expect(calls).toEqual([]);
    expect(nodeUrl({ XIAN_NODE_URL: " http://node.example " })).toBe("http://node.example");
  });
});

describe("showing the network", () => {
  it("says how fresh the newest block is", () => {
    expect([0, 9, 10, 59, 60, 7199, 7200, 86_400, 172_800].map(pulse)).toEqual([
      "Live", "Live", "Last block 10 seconds ago", "Last block 59 seconds ago", "Last block 1 minute ago",
      "Last block 1 hour ago", "Last block 2 hours ago", "Last block 1 day ago", "Last block 2 days ago",
    ]);
    expect(pulse(-3)).toBe("Live"); // clocks differ a little
  });

  it("names a block and its transactions", () => {
    const label = (transactions: number) => blockLabel({ height: 79096, transactions, time: "" });
    expect([0, 1, 2].map(label)).toEqual([
      "Block 79,096, no transactions", "Block 79,096, 1 transaction", "Block 79,096, 2 transactions",
    ]);
  });

  it("appends only new blocks and replaces the row after a reset or chain change", () => {
    const blocks = [5, 4, 3].map(height => ({ height, transactions: 0, time: "" }));
    const current = { name: "dev-1", blocks };
    const plan = (height: number, name = "dev-1") => blockUpdate(current, { name, height });
    expect(plan(3)).toEqual({ reset: false, arriving: [blocks[1], blocks[0]] });
    expect(plan(5)).toEqual({ reset: false, arriving: [] });
    const restart = { reset: true, arriving: [...blocks].reverse() };
    expect(plan(900)).toEqual(restart);
    expect(plan(5, "old-chain")).toEqual(restart);
  });

  it("starts polling with the age and validator label rendered by the server", async () => {
    const network = await loadNetwork("http://node.example", node().fetcher);
    const html = await (await AstroContainer.create()).renderToString(LiveNetwork, { props: { network, age: 35 } });
    expect(html).toContain('data-age="35"');
    expect(html).toContain('Last block 35 seconds ago');
    expect(html).toContain('data-live="validator-label"');
    expect(validatorLabel(1)).toBe("validator runs");
    expect(validatorLabel(4)).toBe("validators run");
  });

  it("draws the blocks with the newest last, each linked to the explorer", async () => {
    const network = await loadNetwork("http://node.example", node().fetcher);
    const html = await (await AstroContainer.create()).renderToString(LiveNetwork, { props: { network, age: 1 } });
    const links = [...html.matchAll(/href="([^"]+)"[^>]*class="block/g)].map(match => match[1]);
    expect(links).toHaveLength(5);
    expect(links.at(-1)).toBe("https://explorer.xian.technology/explorer/block/1200");
    expect(html).toContain("1,200");
    expect(html).toContain("test-1");
  });
});

it("spreads the whole supply, and nothing more", () => {
  expect(ALLOCATION.reduce((sum, part) => sum + part.amount, 0)).toBe(SUPPLY);
  expect(SUPPLY).toBe(111_111_111);
});
