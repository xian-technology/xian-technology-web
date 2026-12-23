// The newest browser wallet on GitHub, so the site links a download without naming a version.

import { BROWSER_WALLET_REPO, GITHUB } from "../data";
import type { Fetch } from "./fizzy";

const RELEASES = `${GITHUB}/${BROWSER_WALLET_REPO}/releases`;
const LATEST = `https://api.github.com/repos/xian-technology/${BROWSER_WALLET_REPO}/releases/latest`;
const ARCHIVE = /\/xian-wallet-extension-[\w.-]+\.zip$/;
const TIMEOUT_MS = 5_000;

/** Where a visitor finds the download when GitHub's API doesn't answer. */
export const RELEASE_PAGE = `${RELEASES}/latest`;

export async function latestBrowserWallet(fetcher: Fetch = fetch): Promise<string> {
  const response = await fetcher(LATEST, {
    headers: { Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for the browser wallet release.`);
  const { assets = [] } = (await response.json()) as { assets?: { browser_download_url: string }[] };
  const url = assets.map(asset => asset.browser_download_url)
    .find(link => link.startsWith(`${RELEASES}/download/`) && ARCHIVE.test(link));
  if (!url) throw new Error("The latest browser wallet release has no extension archive.");
  return url;
}
