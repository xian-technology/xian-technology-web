import { describe, expect, it, vi } from "vitest";
import type { Fetch } from "../src/server/fizzy";
import { DOWNLOADS, isDownload, latestFile } from "../src/server/releases";

const files = (repo: string) => `https://github.com/xian-technology/${repo}/releases/download/v1.2.3`;
const BROWSER = files("xian-wallet-browser");
const APP = files("xian-wallet-app");
const answering = (body: unknown, status = 200): Fetch => async () => new Response(JSON.stringify(body), { status });
const release = (...urls: string[]) => answering({ assets: urls.map(browser_download_url => ({ browser_download_url })) });

describe("wallet releases", () => {
  it("picks each wallet's file out of its repo's latest release", async () => {
    const browser = vi.fn(release(`${BROWSER}/xian-tech-wallet-core-1.2.3.tgz`, `${BROWSER}/xian-wallet-extension-1.2.3.zip`));
    await expect(latestFile(DOWNLOADS["browser-wallet"], browser)).resolves.toBe(`${BROWSER}/xian-wallet-extension-1.2.3.zip`);
    expect(browser.mock.calls[0]![0]).toBe("https://api.github.com/repos/xian-technology/xian-wallet-browser/releases/latest");

    const app = vi.fn(release(`${APP}/app.json`, `${APP}/xian-wallet-app-1.2.3.ipa`, `${APP}/xian-wallet-app-1.2.3.apk`));
    await expect(latestFile(DOWNLOADS["android-wallet"], app)).resolves.toBe(`${APP}/xian-wallet-app-1.2.3.apk`);
    expect(app.mock.calls[0]![0]).toBe("https://api.github.com/repos/xian-technology/xian-wallet-app/releases/latest");
  });

  it("accepts an older APK filename in the renamed repository", async () => {
    const apk = `${APP}/wallet-0.8.0.apk`;
    await expect(latestFile(DOWNLOADS["android-wallet"], release(apk))).resolves.toBe(apk);
  });

  it("fails without exactly one file, so the visitor gets the release page", async () => {
    const android = DOWNLOADS["android-wallet"];
    await expect(latestFile(android, release(`${APP}/xian-wallet-app-1.2.3-android-export.tar.gz`))).rejects.toThrow(/0 matching/);
    await expect(latestFile(android, release(`${APP}/arm64.apk`, `${APP}/x86.apk`))).rejects.toThrow(/2 matching/);
    await expect(latestFile(android, answering({}))).rejects.toThrow(/0 matching/);
    await expect(latestFile(android, answering({}, 403))).rejects.toThrow(/403/);
  });

  it("never sends a visitor to a file outside the wallet's own releases", async () => {
    await expect(latestFile(DOWNLOADS["android-wallet"], release("https://example.com/wallet.apk"))).rejects.toThrow();
    await expect(latestFile(DOWNLOADS["android-wallet"], release(`${BROWSER}/wallet.apk`))).rejects.toThrow();
  });

  it("knows only the listed downloads", () => {
    expect(["browser-wallet", "android-wallet", "ios-wallet", "toString"].map(isDownload)).toEqual([true, true, false, false]);
  });
});
