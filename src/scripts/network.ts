// Adds each new block to the row and keeps the figures current. The page is complete without it.

import { explorerBlock } from "../data";
import { blockLabel, newer, PAUSE_SECONDS, pulse, whole, type Block, type Pulse } from "../lib/network";

const EVERY_MS = 2000;
const root = document.querySelector<HTMLElement>(".live-network");
if (root) follow(root);

function follow(root: HTMLElement): void {
  const row = root.querySelector<HTMLElement>(".blocks")!;
  const kept = row.childElementCount;
  let shown = Number(root.dataset.height);
  let newestAt = performance.now();

  const figure = (name: string, value: string) => {
    const element = root.querySelector(`[data-live="${name}"]`)!;
    if (element.textContent !== value) element.textContent = value;
  };

  const add = (block: Block) => {
    const link = document.createElement("a");
    link.href = explorerBlock(block.height);
    link.className = "block arriving";
    link.tabIndex = -1;
    link.title = blockLabel(block);
    link.style.setProperty("--n", String(block.transactions));
    row.append(link);
    while (row.childElementCount > kept) row.firstElementChild!.remove();
    figure("height", whole(block.height));
  };

  const tellAge = () => {
    const age = (performance.now() - newestAt) / 1000;
    root.querySelector("[data-pulse]")!.textContent = pulse(age);
    root.querySelector("[data-dot]")!.classList.toggle("paused", age >= PAUSE_SECONDS);
  };

  const update = async () => {
    const response = await fetch("/network.json");
    if (!response.ok) return;
    const network: Pulse = await response.json();
    newestAt = performance.now() - network.age * 1000;
    figure("name", network.name);
    figure("pace", `${network.secondsPerBlock.toFixed(1)} s`);
    figure("transactions", whole(network.transactions));
    figure("validators", whole(network.validators));
    const blocks = newer(network.blocks, shown);
    shown = network.blocks[0]!.height;
    // One after the other, the way they were made, and done before the next answer.
    blocks.forEach((block, i) => setTimeout(add, (i * EVERY_MS) / blocks.length, block));
  };

  // The row stands still for whoever points at a block, and nobody asks for a hidden page.
  const tick = async () => {
    if (!document.hidden && !row.matches(":hover")) await update().catch(() => { /* The age tells that nothing came. */ });
    tellAge();
    setTimeout(tick, EVERY_MS);
  };
  setTimeout(tick, EVERY_MS);
}
