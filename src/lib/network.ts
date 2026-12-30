// What the live network page shows, and how it words it. Shared by the server and the browser.

export interface Block {
  height: number;
  transactions: number;
  time: string;
}

export interface Network {
  name: string;
  validators: number;
  /** Counted from the first block. */
  transactions: number;
  secondsPerBlock: number;
  /** Newest first, never empty. */
  blocks: Block[];
}

/** What the browser asks for every other second: the network, and how old its newest block is. */
export interface Pulse extends Network {
  age: number;
}

export const whole = (value: number): string => value.toLocaleString("en-US");

const plural = (count: number, word: string): string => `${count} ${word}${count === 1 ? "" : "s"}`;

const UNITS: readonly [string, number][] = [["day", 86_400], ["hour", 3600], ["minute", 60], ["second", 1]];
/** A block comes every second. Ten without one is a pause worth telling. */
export const PAUSE_SECONDS = 10;

export function pulse(age: number): string {
  if (age < PAUSE_SECONDS) return "Live";
  const [unit, seconds] = UNITS.find(([, size]) => age >= size)!;
  return `Last block ${plural(Math.floor(age / seconds), unit)} ago`;
}

export const blockLabel = ({ height, transactions }: Block): string =>
  `Block ${whole(height)}, ${transactions === 0 ? "no transactions" : plural(transactions, "transaction")}`;

/** The blocks after `shown`, oldest first. A network that was reset starts again below it. */
export function newer(blocks: readonly Block[], shown: number): Block[] {
  const reset = blocks[0]!.height < shown;
  return blocks.filter(({ height }) => reset || height > shown).reverse();
}
