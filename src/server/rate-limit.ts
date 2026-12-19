// Server-side abuse limits for the contact form: a token bucket per client plus one global
// bucket that bounds total mail volume even when client keys are spoofed or shared.

interface Bucket {
  tokens: number;
  updated: number;
}

export interface Limits {
  perClient: number;
  perClientWindowSeconds: number;
  global: number;
  globalWindowSeconds: number;
}

export class RateLimiter {
  readonly #clientRate: number;
  readonly #globalRate: number;
  readonly #global: Bucket;
  // A Map keeps insertion order, so re-inserting on every visit makes the first key the
  // least recently seen client.
  readonly #clients = new Map<string, Bucket>();

  constructor(
    private readonly limits: Limits,
    private readonly maxTrackedClients = 10_000,
    private readonly clock: () => number = () => performance.now() / 1000,
  ) {
    this.#clientRate = limits.perClient / limits.perClientWindowSeconds;
    this.#globalRate = limits.global / limits.globalWindowSeconds;
    this.#global = { tokens: limits.global, updated: clock() };
  }

  /** Spend one submission for `clientKey` when both budgets allow it. */
  allow(clientKey: string): boolean {
    const now = this.clock();
    refill(this.#global, now, this.limits.global, this.#globalRate);
    const client = this.#clients.get(clientKey) ?? { tokens: this.limits.perClient, updated: now };
    refill(client, now, this.limits.perClient, this.#clientRate);
    this.#clients.delete(clientKey);
    this.#clients.set(clientKey, client);
    for (const key of this.#clients.keys()) {
      if (this.#clients.size <= this.maxTrackedClients) break;
      this.#clients.delete(key);
    }
    if (client.tokens < 1 || this.#global.tokens < 1) return false;
    client.tokens -= 1;
    this.#global.tokens -= 1;
    return true;
  }

  trackedClients(): number {
    return this.#clients.size;
  }
}

function refill(bucket: Bucket, now: number, capacity: number, rate: number): void {
  bucket.tokens = Math.min(capacity, bucket.tokens + (now - bucket.updated) * rate);
  bucket.updated = now;
}

/**
 * Identify the submitting client without trusting client-written headers.
 *
 * With no trusted proxies the socket peer is used. With `n` trusted proxies in front of the
 * app, the `n`-th address from the right of X-Forwarded-For was appended by the outermost
 * trusted proxy; entries further left are client-controlled and ignored.
 */
export function clientKey(peer: string, forwardedFor: string | null, trustedProxyHops: number): string {
  if (trustedProxyHops > 0) {
    const forwarded = (forwardedFor ?? "").split(",").map(part => part.trim()).filter(Boolean);
    if (forwarded.length >= trustedProxyHops) return forwarded[forwarded.length - trustedProxyHops]!;
  }
  return peer.trim() || "unknown";
}
