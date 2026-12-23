// Wiring for the on-demand pages: settings from the environment and the process-wide
// services built from them once.

import { getSecret } from "astro:env/server";
import { sendEmail } from "./mail";
import { RateLimiter } from "./rate-limit";
import { latestBrowserWallet } from "./releases";
import { cached, loadBoard, type Board } from "./roadmap";
import { contactSettings, ENV_KEYS, fizzySettings, smtpSettings, type Env } from "./settings";
import type { Services } from "./contact";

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

export const RELEASE_TTL_MS = 10 * 60_000;

export const browserWallet: () => Promise<string> = cached(() => latestBrowserWallet(), RELEASE_TTL_MS);
