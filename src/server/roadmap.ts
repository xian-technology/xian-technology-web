// The roadmap board: Fizzy columns and cards turned into what the roadmap page shows.

import { getBoardCards, getBoardColumns, type Client } from "./fizzy";
import type { FizzySettings } from "./settings";

type Json = Record<string, unknown>;

export interface Card {
  id: string;
  number: number;
  title: string;
  url: string;
  tags: string[];
}

export interface Column {
  id: string;
  name: string;
  cards: Card[];
}

export interface Board {
  columns: Column[];
  done: Card[];
}

// Fizzy's workflow names, renamed to the phases visitors see.
const COLUMN_NAMES: Record<string, string> = {
  specification: "Design",
  "working on": "Execute",
  testing: "Validate",
};

const asObject = (value: unknown): Json =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Json) : {};
const present = (value: unknown): boolean => value !== null && value !== undefined;

export function parseBool(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (!present(value)) return false;
  if (typeof value === "number") return value !== 0;
  const text = String(value).trim().toLowerCase();
  if (["true", "1", "yes", "y", "on"].includes(text)) return true;
  if (["false", "0", "no", "n", "off", ""].includes(text)) return false;
  return Boolean(value);
}

/** Tag names from a tag list, where each tag is a name or an object with one. */
export function tagNames(raw: unknown): string[] {
  if (!raw) return [];
  const tags: unknown[] = Array.isArray(raw) ? raw : [raw];
  const name = (tag: unknown) => (typeof tag === "object" && tag !== null ? asObject(tag).name : tag);
  return tags.map(tag => String(name(tag) ?? "").trim()).filter(Boolean);
}

function card(data: Json): Card {
  return {
    id: String(data.id ?? ""),
    number: Number(data.number ?? 0),
    title: String(data.title ?? ""),
    url: String(data.url ?? ""),
    tags: tagNames(data.tags),
  };
}

const byNumber = (a: Card, b: Card) => a.number - b.number;
const idOf = (value: unknown): string => (present(value) ? String(value).trim() : "");

/** A card counts as on the board when it names this board, or names none. */
function onBoard(item: Json, boardId: string): boolean {
  const board = asObject(item.board);
  if (present(board.id)) return String(board.id) === boardId;
  if (present(item.board_id)) return String(item.board_id) === boardId;
  return true;
}

const columnOf = (item: Json): string => idOf(present(item.column_id) ? item.column_id : asObject(item.column).id);

/** Columns in board order; columns without a position go last. */
const ordered = (columns: Json[]): Json[] =>
  [...columns].sort((a, b) =>
    Number(!present(a.position)) - Number(!present(b.position)) || Number(a.position ?? 0) - Number(b.position ?? 0));

function displayColumn(column: Json, cards: Card[]): Column {
  const name = String(column.name ?? "");
  return { id: String(column.id ?? ""), name: COLUMN_NAMES[name.trim().toLowerCase()] ?? name, cards: cards.sort(byNumber) };
}

/** Arrange cards into the board's columns; cards with no known column wait in "Investigate". */
export function arrange(columns: Json[], open: Json[], closed: Json[], boardId: string, excludedTags: Set<string>): Board {
  const shown = (item: Json) =>
    onBoard(item, boardId) && !tagNames(item.tags).some(tag => excludedTags.has(tag.toLowerCase()));
  const lanes = ordered(columns).map(column => ({ column, cards: [] as Card[] }));
  const byColumn = new Map(lanes.map(lane => [idOf(lane.column.id), lane.cards]));
  const untriaged: Card[] = [];
  const done = new Map<string, Card>();
  const finish = (item: Json) => {
    const finished = card(item);
    if (finished.id && !done.has(finished.id)) done.set(finished.id, finished);
  };

  for (const item of open.filter(shown)) {
    if (parseBool(item.closed)) finish(item);
    else {
      const column = columnOf(item);
      ((column && byColumn.get(column)) || untriaged).push(card(item));
    }
  }
  closed.filter(shown).forEach(finish);

  return {
    columns: [
      { id: "untriaged", name: "Investigate", cards: untriaged.sort(byNumber) },
      ...lanes.map(lane => displayColumn(lane.column, lane.cards)),
    ],
    done: [...done.values()].sort(byNumber),
  };
}

export async function loadBoard(settings: FizzySettings, fetcher?: Client["fetch"]): Promise<Board> {
  if (!settings.token) throw new Error("Missing FIZZY_TOKEN for Fizzy API access.");
  const client: Client = { baseUrl: settings.baseUrl, accountSlug: settings.accountSlug, token: settings.token, fetch: fetcher };
  const [columns, open, closed] = await Promise.all([
    getBoardColumns(client, settings.boardId),
    getBoardCards(client, settings.boardId),
    getBoardCards(client, settings.boardId, "closed"),
  ]);
  return arrange(columns, open, closed, settings.boardId, settings.excludedTags);
}

/** Visitors share one board for a minute, so a busy page does not hammer Fizzy. */
export function cached<T>(load: () => Promise<T>, ttlMs: number, now: () => number = Date.now): () => Promise<T> {
  let entry: { at: number; value: Promise<T> } | undefined;
  return () => {
    if (!entry || now() - entry.at >= ttlMs) {
      const value = load();
      entry = { at: now(), value };
      // A failure is not cached: the next visitor tries again.
      value.catch(() => {
        if (entry?.value === value) entry = undefined;
      });
    }
    return entry.value;
  };
}
