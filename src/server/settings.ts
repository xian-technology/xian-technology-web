// Runtime settings for the live network, the roadmap and the contact form, read from environment variables.
// Every variable is optional: without them the pages still render, without live data or mail.

import type { Limits } from "./rate-limit";

export const ENV_KEYS = [
  "XIAN_NODE_URL",
  "FIZZY_TOKEN", "FIZZY_ACCOUNT_SLUG", "FIZZY_BOARD_ID", "FIZZY_BASE_URL", "FIZZY_EXCLUDE_TAGS",
  "CONTACT_EMAIL_TO", "CONTACT_EMAIL_FROM",
  "SMTP_HOST", "SMTP_PORT", "SMTP_USERNAME", "SMTP_PASSWORD", "SMTP_USE_TLS", "SMTP_USE_SSL",
  "CONTACT_SUBMISSION_COOLDOWN_SECONDS", "CONTACT_RATE_PER_CLIENT",
  "CONTACT_RATE_PER_CLIENT_WINDOW_SECONDS", "CONTACT_RATE_GLOBAL",
  "CONTACT_RATE_GLOBAL_WINDOW_SECONDS", "CONTACT_TRUSTED_PROXY_HOPS",
] as const;

export type Env = Partial<Record<(typeof ENV_KEYS)[number], string>>;

export interface FizzySettings {
  token: string;
  accountSlug: string;
  boardId: string;
  baseUrl: string;
  excludedTags: Set<string>;
}

export interface SmtpSettings {
  host: string;
  port: number;
  username: string;
  password: string;
  useTls: boolean;
  useSsl: boolean;
}

export interface ContactSettings {
  recipient: string;
  sender: string;
  cooldownSeconds: number;
  limits: Limits;
  trustedProxyHops: number;
}

const text = (value: string | undefined): string => (value ?? "").trim();

/** A positive, finite number, or the default for anything else. */
export function positiveNumber(raw: string | undefined, fallback: number): number {
  const value = text(raw) ? Number(text(raw)) : fallback;
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/** The default for an empty or unknown word, so that a typo cannot turn encryption off. */
export function flag(raw: string | undefined, fallback: boolean): boolean {
  const word = text(raw).toLowerCase();
  if (["1", "true", "yes", "on"].includes(word)) return true;
  return ["0", "false", "no", "off"].includes(word) ? false : fallback;
}

/** The node the live network page reads. Empty: the page shows no live figures. */
export const nodeUrl = (env: Env): string => text(env.XIAN_NODE_URL);

export function fizzySettings(env: Env): FizzySettings {
  return {
    token: text(env.FIZZY_TOKEN),
    accountSlug: (text(env.FIZZY_ACCOUNT_SLUG) || "1").replace(/^\/+/, ""),
    boardId: text(env.FIZZY_BOARD_ID) || "03fiomkit5oknquymk0ooi26m",
    baseUrl: text(env.FIZZY_BASE_URL) || "https://tasks.xian.technology",
    excludedTags: new Set(
      text(env.FIZZY_EXCLUDE_TAGS).split(",").map(tag => tag.trim().toLowerCase()).filter(Boolean),
    ),
  };
}

export function smtpSettings(env: Env): SmtpSettings {
  return {
    host: text(env.SMTP_HOST),
    port: positiveNumber(env.SMTP_PORT, 587),
    username: text(env.SMTP_USERNAME),
    password: text(env.SMTP_PASSWORD),
    useTls: flag(env.SMTP_USE_TLS, true),
    useSsl: flag(env.SMTP_USE_SSL, false),
  };
}

export function contactSettings(env: Env): ContactSettings {
  const recipient = text(env.CONTACT_EMAIL_TO) || "info@xian.technology";
  const hops = text(env.CONTACT_TRUSTED_PROXY_HOPS);
  const cooldown = text(env.CONTACT_SUBMISSION_COOLDOWN_SECONDS);
  return {
    recipient,
    sender: text(env.CONTACT_EMAIL_FROM) || text(env.SMTP_USERNAME) || recipient,
    cooldownSeconds: /^-?\d+$/.test(cooldown) ? Math.max(0, Number(cooldown)) : 30,
    limits: {
      perClient: Math.trunc(positiveNumber(env.CONTACT_RATE_PER_CLIENT, 3)),
      perClientWindowSeconds: positiveNumber(env.CONTACT_RATE_PER_CLIENT_WINDOW_SECONDS, 600),
      global: Math.trunc(positiveNumber(env.CONTACT_RATE_GLOBAL, 30)),
      globalWindowSeconds: positiveNumber(env.CONTACT_RATE_GLOBAL_WINDOW_SECONDS, 3600),
    },
    trustedProxyHops: /^\d+$/.test(hops) ? Number(hops) : 0,
  };
}
