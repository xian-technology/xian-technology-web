// Download links follow the latest stable GitHub release of each wallet.
import { GITHUB } from "../data";
import type { Fetch } from "./fizzy";
import { cached } from "./roadmap";

const APP = "xian-wallet-app";
const BROWSER = "xian-wallet-browser";
const RELEASE_TTL_MS = 10 * 60_000;
const TIMEOUT_MS = 5_000;

function desktop(suffix: string) {
  return { repo: APP, matches: (name: string, version: string) => name === `xian-wallet-app-${version}-${suffix}` } as const;
}

export const DOWNLOADS = {
  "browser-wallet": { repo: BROWSER, matches: (name: string, version: string) => name === `xian-wallet-extension-${version}.zip` },
  "android-wallet": { repo: APP, matches: (name: string) => /^[\w.-]+\.apk$/.test(name) },
  "windows-wallet": desktop("windows-x64.exe"),
  "macos-wallet": desktop("macos-universal.dmg"),
  "linux-wallet": desktop("linux-x64.AppImage"),
  "linux-wallet-deb": desktop("linux-x64.deb"),
} as const;

export type DownloadName = keyof typeof DOWNLOADS;
export const isDownload = (name: string): name is DownloadName => Object.hasOwn(DOWNLOADS, name);

function isReleaseApk(file: string, version: string): boolean {
  // Every historical filename must still agree with the release tag.
  return file === `xian-wallet-app-${version}-android.apk`
    || file === `xian-wallet-app-${version}.apk`
    || file === `xian-wallet-mobile-${version}.apk`
    || file === `wallet-${version}.apk`;
}

async function latestAssets(repo: string, fetcher: Fetch) {
  const response = await fetcher(`https://api.github.com/repos/xian-technology/${repo}/releases/latest`, {
    headers: { Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for the latest ${repo} release.`);
  const { tag_name: tag, assets = [] } = await response.json() as {
    tag_name: string;
    assets?: { browser_download_url: string }[];
  };
  if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw new Error(`Invalid release tag for ${repo}.`);
  const prefix = `${GITHUB}/${repo}/releases/download/${tag}/`;
  const urls = assets.map(asset => asset.browser_download_url).filter(url => url.startsWith(prefix));
  return { urls, prefix, version: tag.slice(1) };
}

/** One cached GitHub request serves every platform from the same release. */
export function createWalletFile(fetcher: Fetch = fetch) {
  const latest = {
    [BROWSER]: cached(() => latestAssets(BROWSER, fetcher), RELEASE_TTL_MS),
    [APP]: cached(() => latestAssets(APP, fetcher), RELEASE_TTL_MS),
  };
  return async (name: DownloadName): Promise<string> => {
    const { repo, matches } = DOWNLOADS[name];
    const { urls, prefix, version } = await latest[repo]();
    const files = urls.filter(url => matches(url.slice(prefix.length), version));
    if (files.length !== 1) throw new Error(`The latest ${repo} release has ${files.length} matching files for ${name} instead of one.`);
    if (name === "android-wallet" && !isReleaseApk(files[0]!.slice(prefix.length), version)) {
      throw new Error(`Unexpected Android package for ${repo} ${version}.`);
    }
    return files[0]!;
  };
}
