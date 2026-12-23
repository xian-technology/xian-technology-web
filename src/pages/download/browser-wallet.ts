// Sends a visitor to the newest browser wallet archive, or to its release page if that fails.
import type { APIRoute } from "astro";
import { RELEASE_PAGE } from "../../server/releases";
import { browserWallet } from "../../server/runtime";

export const prerender = false;

export const GET: APIRoute = async ({ redirect }) => {
  try {
    return redirect(await browserWallet(), 302);
  } catch (error) {
    console.error("Browser wallet download unavailable:", error instanceof Error ? error.message : error);
    return redirect(RELEASE_PAGE, 302);
  }
};
