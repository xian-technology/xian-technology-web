// The live figures of a Xian network, read from one of its nodes. The visitor's browser never
// talks to the node: all visitors share one answer.

import type { Block, Network } from "../lib/network";
import type { Fetch } from "./fizzy";

const BLOCKS = 48;
const TIMEOUT_MS = 4000;

interface IndexedBlock {
  height: number;
  tx_count: number;
  block_time_iso: string;
}

function reader(node: string, fetcher: Fetch) {
  const base = node.replace(/\/+$/, "");
  const get = async (path: string) => {
    const response = await fetcher(base + path, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`The node answered ${path} with ${response.status}.`);
    const reply = await response.json();
    if ("error" in reply) throw new Error(`The node reported an error for ${path}.`);
    return reply.result;
  };
  const query = async (path: string) => {
    const { code, value } = (await get(`/abci_query?path=${encodeURIComponent(`"${path}"`)}`)).response;
    if (code !== 0 || !value) throw new Error(`The node does not answer ${path}.`);
    return JSON.parse(Buffer.from(value, "base64").toString("utf8"));
  };
  return { get, query };
}

function count(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new Error("The node returned an invalid count.");
  }
  return value;
}

function validatorTotal(value: unknown): number {
  const total = count(typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value);
  if (!total) throw new Error("The node reported no validators.");
  return total;
}

function recentBlocks(indexed: IndexedBlock[]): Block[] {
  const blocks: Block[] = [];
  for (const { height, tx_count, block_time_iso } of indexed) {
    // Genesis records the initial allocation with a Unix epoch timestamp.
    if (height === 0) continue;
    const previous = blocks.at(-1);
    if (previous && height !== previous.height - 1) throw new Error("Nonconsecutive blocks.");
    if (typeof block_time_iso !== "string") throw new Error("Missing block time.");
    blocks.push({ height: count(height), transactions: count(tx_count), time: new Date(block_time_iso).toISOString() });
  }
  if (!blocks.length) throw new Error("The node has no blocks yet.");
  return blocks;
}

export async function loadNetwork(node: string, fetcher: Fetch = fetch): Promise<Network> {
  if (!node) throw new Error("XIAN_NODE_URL is not set.");
  const { get, query } = reader(node, fetcher);
  const [status, validators, index, indexed] = await Promise.all([
    get("/status"), get("/validators"), query("/bds_status"), query(`/blocks/limit=${BLOCKS}`),
  ]);
  const name = status.node_info.network;
  if (typeof name !== "string" || !name.trim()) throw new Error("Missing chain ID.");
  if (index.db_status !== "ok") throw new Error("The block index is unavailable.");
  const blocks = recentBlocks(indexed);
  const span = seconds(blocks[0]!) - seconds(blocks.at(-1)!);
  return {
    name,
    validators: validatorTotal(validators.total),
    transactions: count(index.indexed.indexed_tx_count),
    secondsPerBlock: span / Math.max(blocks.length - 1, 1),
    blocks,
  };
}

const seconds = (block: Block): number => Date.parse(block.time) / 1000;

export const ageOf = (network: Network, now = Date.now()): number => now / 1000 - seconds(network.blocks[0]!);
