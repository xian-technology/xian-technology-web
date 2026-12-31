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
    return (await response.json()).result;
  };
  const query = async (path: string) => {
    const { code, value } = (await get(`/abci_query?path=${encodeURIComponent(`"${path}"`)}`)).response;
    if (code !== 0 || !value) throw new Error(`The node does not answer ${path}.`);
    return JSON.parse(Buffer.from(value, "base64").toString("utf8"));
  };
  return { get, query };
}

const shown = ({ height, tx_count, block_time_iso }: IndexedBlock): Block =>
  ({ height, transactions: tx_count, time: new Date(block_time_iso).toISOString() });

export async function loadNetwork(node: string, fetcher: Fetch = fetch): Promise<Network> {
  if (!node) throw new Error("XIAN_NODE_URL is not set.");
  const { get, query } = reader(node, fetcher);
  const [status, validators, index, indexed] = await Promise.all([
    get("/status"), get("/validators"), query("/bds_status"), query(`/blocks/limit=${BLOCKS}`),
  ]);
  // BDS records the genesis allocation at height zero with a Unix epoch timestamp.
  const blocks = (indexed as IndexedBlock[]).filter(block => block.height > 0).map(shown);
  if (!blocks.length) throw new Error("The node has no blocks yet.");
  const span = seconds(blocks[0]!) - seconds(blocks.at(-1)!);
  return {
    name: status.node_info.network,
    validators: Number(validators.total),
    transactions: index.indexed.indexed_tx_count,
    secondsPerBlock: span / Math.max(blocks.length - 1, 1),
    blocks,
  };
}

const seconds = (block: Block): number => Date.parse(block.time) / 1000;

export const ageOf = (network: Network, now = Date.now()): number => now / 1000 - seconds(network.blocks[0]!);
