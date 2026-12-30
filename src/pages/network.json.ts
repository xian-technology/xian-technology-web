// The figures of the live network page, for the browser to ask again.
import type { APIRoute } from "astro";
import type { Pulse } from "../lib/network";
import { ageOf } from "../server/network";
import { liveNetwork } from "../server/runtime";

export const prerender = false;

const headers = { "Cache-Control": "no-store" };

export const GET: APIRoute = async () => {
  try {
    const network = await liveNetwork();
    return Response.json({ ...network, age: ageOf(network) } satisfies Pulse, { headers });
  } catch {
    return Response.json({ error: "The network does not answer." }, { status: 503, headers });
  }
};
