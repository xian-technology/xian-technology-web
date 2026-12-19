// A small Fizzy API client. The bearer token is only ever sent to the configured origin:
// pagination links and redirects that leave it are refused before any request is made.

export const MAX_PAGES = 100;
const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 15_000;

type Json = Record<string, unknown>;
export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

export interface Client {
  baseUrl: string;
  accountSlug: string;
  token: string;
  fetch?: Fetch;
}

function origin(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("Fizzy URL must use an HTTP(S) origin without credentials");
  }
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error("Fizzy URL must use an HTTP(S) origin without credentials");
  }
  return parsed.origin;
}

/** The URL without its fragment, after checking it stays on the configured origin. */
export function sameOrigin(baseUrl: string, url: string): string {
  if (origin(url) !== origin(baseUrl)) {
    throw new Error("Fizzy pagination and redirects must stay on the configured origin");
  }
  const parsed = new URL(url);
  parsed.hash = "";
  return parsed.href;
}

export function buildUrl(baseUrl: string, accountSlug: string, path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  let route = path.startsWith("/") ? path : `/${path}`;
  const prefix = accountSlug ? `/${accountSlug}` : "";
  if (prefix && route !== prefix && !route.startsWith(`${prefix}/`)) route = prefix + route;
  return baseUrl.replace(/\/+$/, "") + route;
}

export function nextLink(header: string | null): string {
  return header?.match(/<([^>]+)>;\s*rel="next"/)?.[1] ?? "";
}

const withQuery = (url: string, params?: Record<string, string>): string =>
  params ? `${url}?${new URLSearchParams(params)}` : url;

/** One request with the token; transport failures become Fizzy errors. */
async function request(client: Client, url: string): Promise<Response> {
  try {
    return await (client.fetch ?? fetch)(url, {
      headers: { Authorization: `Bearer ${client.token}`, Accept: "application/json", "User-Agent": "xian-tech/roadmap" },
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new Error(`Fizzy API request failed: ${error instanceof Error ? error.message : error}`);
  }
}

/** Where a redirect response points, or "" for any other response. */
function redirectTarget(response: Response, from: string): string {
  const location = response.headers.get("location");
  return response.status >= 300 && response.status < 400 && location ? new URL(location, from).href : "";
}

/** GET one JSON document, following same-origin redirects by hand. */
async function getJson(client: Client, url: string): Promise<{ data: unknown; headers: Headers; url: string }> {
  let current = sameOrigin(client.baseUrl, url);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const response = await request(client, current);
    const target = redirectTarget(response, current);
    if (target) {
      current = sameOrigin(client.baseUrl, target);
      continue;
    }
    const body = await response.text();
    if (!response.ok) throw new Error(`Fizzy API error ${response.status}: ${body}`);
    return { data: body ? JSON.parse(body) : null, headers: response.headers, url: current };
  }
  throw new Error("Fizzy API redirected too many times");
}

const objects = (data: unknown): Json[] =>
  Array.isArray(data) ? data.filter((item): item is Json => typeof item === "object" && item !== null && !Array.isArray(item)) : [];

/** Every page of a list endpoint, following Link: rel="next" headers. */
export async function getPaginated(client: Client, path: string, params?: Record<string, string>): Promise<Json[]> {
  let next = withQuery(buildUrl(client.baseUrl, client.accountSlug, path), params);
  const results: Json[] = [];
  const seen = new Set<string>();
  while (next) {
    next = sameOrigin(client.baseUrl, next);
    if (seen.has(next)) throw new Error("Fizzy pagination cycle detected");
    if (seen.size >= MAX_PAGES) throw new Error("Fizzy pagination page limit exceeded");
    seen.add(next);
    const page = await getJson(client, next);
    results.push(...objects(page.data));
    const link = nextLink(page.headers.get("link"));
    next = link ? new URL(link, page.url).href : "";
  }
  return results;
}

export async function getBoardColumns(client: Client, boardId: string): Promise<Json[]> {
  const url = buildUrl(client.baseUrl, client.accountSlug, `/boards/${boardId}/columns`);
  return objects((await getJson(client, url)).data);
}

export function getBoardCards(client: Client, boardId: string, indexedBy?: string): Promise<Json[]> {
  return getPaginated(client, "/cards.json", { "board_ids[]": boardId, ...(indexedBy && { indexed_by: indexedBy }) });
}
