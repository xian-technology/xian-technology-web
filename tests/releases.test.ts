import { describe, expect, it, vi } from "vitest";
import type { Fetch } from "../src/server/fizzy";
import { latestBrowserWallet } from "../src/server/releases";

const DOWNLOADS = "https://github.com/xian-technology/xian-wallet-browser/releases/download/v1.2.3";
const answering = (body: unknown, status = 200): Fetch => async () => new Response(JSON.stringify(body), { status });
const release = (...urls: string[]) => ({ assets: urls.map(browser_download_url => ({ browser_download_url })) });

describe("browser wallet release", () => {
  it("picks the extension archive out of the latest release", async () => {
    const fetcher = vi.fn(answering(release(`${DOWNLOADS}/xian-tech-wallet-core-1.2.3.tgz`, `${DOWNLOADS}/xian-wallet-extension-1.2.3.zip`)));
    await expect(latestBrowserWallet(fetcher)).resolves.toBe(`${DOWNLOADS}/xian-wallet-extension-1.2.3.zip`);
    expect(fetcher.mock.calls[0]![0]).toBe("https://api.github.com/repos/xian-technology/xian-wallet-browser/releases/latest");
  });

  it("fails when there is no archive, so the visitor gets the release page", async () => {
    await expect(latestBrowserWallet(answering(release(`${DOWNLOADS}/notes.txt`)))).rejects.toThrow(/no extension archive/);
    await expect(latestBrowserWallet(answering({}))).rejects.toThrow(/no extension archive/);
    await expect(latestBrowserWallet(answering({}, 403))).rejects.toThrow(/403/);
  });

  it("never sends a visitor to an archive outside the wallet's own releases", async () => {
    await expect(latestBrowserWallet(answering(release("https://example.com/xian-wallet-extension-1.2.3.zip")))).rejects.toThrow();
  });
});
