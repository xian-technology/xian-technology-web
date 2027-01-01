import { describe, expect, it, vi } from "vitest";
import type { Fetch } from "../src/server/fizzy";
import { createWalletFile, isDownload, type DownloadName } from "../src/server/releases";

const files = (repo: string) => `https://github.com/xian-technology/${repo}/releases/download/v1.2.3`;
const BROWSER = files("xian-wallet-browser");
const APP = files("xian-wallet-app");
const answering = (body: unknown, status = 200): Fetch => async () => new Response(JSON.stringify(body), { status });
const release = (...urls: string[]) => answering({ tag_name: "v1.2.3", assets: urls.map(browser_download_url => ({ browser_download_url })) });

const latestFile = (name: DownloadName, fetcher: Fetch) => createWalletFile(fetcher)(name);

describe("wallet releases", () => {
  it("picks each wallet's file out of its repo's latest release", async () => {
    const browser = vi.fn(release(`${BROWSER}/xian-tech-wallet-core-1.2.3.tgz`, `${BROWSER}/xian-wallet-extension-1.2.3.zip`));
    await expect(latestFile("browser-wallet", browser)).resolves.toBe(`${BROWSER}/xian-wallet-extension-1.2.3.zip`);
    expect(browser.mock.calls[0]![0]).toBe("https://api.github.com/repos/xian-technology/xian-wallet-browser/releases/latest");

    const app = vi.fn(release(`${APP}/app.json`, `${APP}/xian-wallet-app-1.2.3.ipa`, `${APP}/xian-wallet-app-1.2.3.apk`));
    await expect(latestFile("android-wallet", app)).resolves.toBe(`${APP}/xian-wallet-app-1.2.3.apk`);
    expect(app.mock.calls[0]![0]).toBe("https://api.github.com/repos/xian-technology/xian-wallet-app/releases/latest");
  });

  it("selects the signed Android APK beside the Expo export", async () => {
    const prefix = "https://github.com/xian-technology/xian-wallet-app/releases/download/v0.10.0";
    const apk = `${prefix}/xian-wallet-app-0.10.0-android.apk`;
    const fetcher = answering({
      tag_name: "v0.10.0",
      assets: [
        { browser_download_url: `${prefix}/xian-wallet-app-0.10.0-android-export.tar.gz` },
        { browser_download_url: apk },
      ],
    });
    await expect(latestFile("android-wallet", fetcher)).resolves.toBe(apk);
  });

  it.each([
    "xian-wallet-app-1.2.3-android.apk",
    "xian-wallet-app-1.2.3.apk",
    "xian-wallet-mobile-1.2.3.apk",
    "wallet-1.2.3.apk",
  ])("accepts the matching release APK %s", async file => {
    const apk = `${APP}/${file}`;
    await expect(latestFile("android-wallet", release(apk))).resolves.toBe(apk);
  });

  it.each([
    ["browser-wallet", BROWSER, "xian-wallet-extension-1.2.2.zip"],
    ["browser-wallet", BROWSER, "xian-wallet-extension-1.2.3-debug.zip"],
    ["android-wallet", APP, "xian-wallet-app-1.2.2-android.apk"],
    ["android-wallet", APP, "xian-wallet-app-1.2.2.apk"],
    ["android-wallet", APP, "xian-wallet-mobile-1.2.2.apk"],
    ["android-wallet", APP, "wallet-1.2.2.apk"],
    ["android-wallet", APP, "xian-wallet-app-1.2.3-android-export.apk"],
    ["android-wallet", APP, "app-release-unsigned.apk"],
  ] as const)("falls back for a mismatched %s archive at %s/%s", async (name, base, file) => {
    await expect(latestFile(name, release(`${base}/${file}`))).rejects.toThrow();
  });

  it("fails without exactly one file, so the visitor gets the release page", async () => {
    const android = "android-wallet";
    await expect(latestFile(android, release(`${APP}/xian-wallet-app-1.2.3-android-export.tar.gz`))).rejects.toThrow(/0 matching/);
    await expect(latestFile(android, release(`${APP}/arm64.apk`, `${APP}/x86.apk`))).rejects.toThrow(/2 matching/);
    await expect(latestFile(android, answering({ tag_name: "v1.2.3" }))).rejects.toThrow(/0 matching/);
    await expect(latestFile(android, answering({ tag_name: "v1.2.3-rc.1" }))).rejects.toThrow(/Invalid release tag/);
    await expect(latestFile(android, answering({}, 403))).rejects.toThrow(/403/);
  });

  it("never sends a visitor to a file outside the wallet's own releases", async () => {
    await expect(latestFile("android-wallet", release("https://example.com/wallet.apk"))).rejects.toThrow();
    await expect(latestFile("android-wallet", release(`${BROWSER}/wallet.apk`))).rejects.toThrow();
  });

  it("knows only the listed downloads", () => {
    expect(["browser-wallet", "android-wallet", "ios-wallet", "toString"].map(isDownload)).toEqual([true, true, false, false]);
  });
});

describe("desktop downloads", () => {
  const desktop = {
    "windows-wallet": "windows-x64.exe",
    "macos-wallet": "macos-universal.dmg",
    "linux-wallet": "linux-x64.AppImage",
    "linux-wallet-deb": "linux-x64.deb",
  } as const;
  const asset = (suffix: string) => APP + "/xian-wallet-app-1.2.3-" + suffix;

  it("uses one release lookup for desktop and Android, even during concurrent downloads", async () => {
    const urls = Object.values(desktop).map(asset);
    const apk = asset("android.apk");
    const fetcher = vi.fn(release(...urls, apk, APP + "/SHA256SUMS", asset("windows-arm64.exe")));
    const download = createWalletFile(fetcher);
    await Promise.all(Object.entries(desktop).map(async ([route, suffix]) => {
      if (!isDownload(route)) throw new Error("Missing route " + route);
      expect(await download(route)).toBe(asset(suffix));
    }));
    expect(await download("android-wallet")).toBe(apk);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0]![0]).toBe("https://api.github.com/repos/xian-technology/xian-wallet-app/releases/latest");
  });

  it("rejects other versions, architectures, repositories and ambiguous files", async () => {
    for (const [route, suffix] of Object.entries(desktop)) {
      if (!isDownload(route)) throw new Error("Missing route " + route);
      const url = asset(suffix);
      const foreign = url.replace(APP, BROWSER);
      const stale = url.replace("app-1.2.3", "app-1.2.2");
      const wrongArch = url.replace(/universal|x64/, "arm64");
      const invalid = release(foreign, stale, wrongArch, url + ".sig", url.replace("/v1.2.3/", "/../"));
      await expect(createWalletFile(invalid)(route)).rejects.toThrow(/0 matching/);
      await expect(createWalletFile(release(url, url))(route)).rejects.toThrow(/2 matching/);
    }
  });

  it("keeps the browser cache separate and retries a failed GitHub request", async () => {
    const fetcher = vi.fn<Fetch>()
      .mockImplementationOnce(answering({}, 503))
      .mockImplementationOnce(release(asset(desktop["windows-wallet"])))
      .mockImplementationOnce(release(BROWSER + "/xian-wallet-extension-1.2.3.zip"));
    const download = createWalletFile(fetcher);
    await expect(download("windows-wallet")).rejects.toThrow(/503/);
    await expect(download("windows-wallet")).resolves.toBe(asset(desktop["windows-wallet"]));
    await expect(download("browser-wallet")).resolves.toContain("extension-1.2.3.zip");
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
});
