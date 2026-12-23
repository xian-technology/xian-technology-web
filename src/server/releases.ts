// The newest wallet files on GitHub, so the site links downloads without naming a version.

import { GITHUB } from "../data";
import type { Fetch } from "./fizzy";

export interface Download {
  repo: string;
  file: RegExp;
}

/** The downloads under /download/, each found by its file name in the repo's latest release. */
export const DOWNLOADS = {
  "browser-wallet": { repo: "xian-wallet-browser", file: /\/xian-wallet-extension-[\w.-]+\.zip$/ },
  "android-wallet": { repo: "xian-wallet-mobile", file: /\/[\w.-]+\.apk$/ },
} as const satisfies Record<string, Download>;

export type DownloadName = keyof typeof DOWNLOADS;
export const isDownload = (name: string): name is DownloadName => Object.hasOwn(DOWNLOADS, name);

const TIMEOUT_MS = 5_000;

/** The one matching file. None or several is an error: guessing could hand out the wrong build. */
export async function latestFile({ repo, file }: Download, fetcher: Fetch = fetch): Promise<string> {
  const response = await fetcher(`https://api.github.com/repos/xian-technology/${repo}/releases/latest`, {
    headers: { Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for the latest ${repo} release.`);
  const { assets = [] } = (await response.json()) as { assets?: { browser_download_url: string }[] };
  const matches = assets.map(asset => asset.browser_download_url)
    .filter(url => url.startsWith(`${GITHUB}/${repo}/releases/download/`) && file.test(url));
  if (matches.length !== 1) throw new Error(`The latest ${repo} release has ${matches.length} matching files instead of one.`);
  return matches[0]!;
}
