// Wiring for the on-demand pages: settings from the environment and the process-wide
// services built from them once.

import { getSecret } from "astro:env/server";
import { sendEmail } from "./mail";
import { loadNetwork } from "./network";
import { RateLimiter } from "./rate-limit";
import { DOWNLOADS, latestFile, type DownloadName } from "./releases";
import { cached, loadBoard, type Board } from "./roadmap";
import { contactSettings, ENV_KEYS, fizzySettings, nodeUrl, smtpSettings, type Env } from "./settings";
import type { Services } from "./contact";
import type { Network } from "../lib/network";

const env = (): Env => Object.fromEntries(ENV_KEYS.map(key => [key, getSecret(key)]));

let contact: Services | undefined;

/** Shared by every request in this server process, so the limits hold across visitors. */
export function contactServices(): Services {
  if (!contact) {
    const values = env();
    const settings = contactSettings(values);
    const smtp = smtpSettings(values);
    contact = {
      settings,
      limiter: new RateLimiter(settings.limits),
      send: letter => sendEmail(smtp, letter),
      logError: (message, error) => console.error(message, error),
    };
  }
  return contact;
}

export const ROADMAP_TTL_MS = 60_000;

export const roadmap: () => Promise<Board> = cached(() => loadBoard(fizzySettings(env())), ROADMAP_TTL_MS);

/** About one block, so that many visitors cost the node no more than one. */
export const NETWORK_TTL_MS = 1000;

export const liveNetwork: () => Promise<Network> = cached(() => loadNetwork(nodeUrl(env())), NETWORK_TTL_MS);

export const RELEASE_TTL_MS = 10 * 60_000;

export const walletFile: Record<DownloadName, () => Promise<string>> = {
  "browser-wallet": cached(() => latestFile(DOWNLOADS["browser-wallet"]), RELEASE_TTL_MS),
  "android-wallet": cached(() => latestFile(DOWNLOADS["android-wallet"]), RELEASE_TTL_MS),
};
