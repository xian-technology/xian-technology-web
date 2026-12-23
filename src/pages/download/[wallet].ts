// Sends a visitor to the file in a wallet's newest release, or to the release page if that fails.
import type { APIRoute } from "astro";
import { latestRelease } from "../../data";
import { DOWNLOADS, isDownload } from "../../server/releases";
import { walletFile } from "../../server/runtime";

export const prerender = false;

export const GET: APIRoute = async ({ params, redirect }) => {
  const name = params.wallet ?? "";
  if (!isDownload(name)) return new Response(null, { status: 404 });
  try {
    return redirect(await walletFile[name](), 302);
  } catch (error) {
    console.error(`Download of ${name} unavailable:`, error instanceof Error ? error.message : error);
    return redirect(latestRelease(DOWNLOADS[name].repo), 302);
  }
};
