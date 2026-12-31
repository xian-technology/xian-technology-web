// Adds each new block to the row and keeps the figures current. The page is complete without it.

import { explorerBlock } from "../data";
import { blockLabel, blockUpdate, PAUSE_SECONDS, pulse, validatorLabel, whole, type Block, type Pulse } from "../lib/network";

const EVERY_MS = 2000;
const root = document.querySelector<HTMLElement>(".live-network");
if (root) follow(root);

function follow(root: HTMLElement): void {
  const row = root.querySelector<HTMLElement>(".blocks")!;
  let shown = { name: root.querySelector('[data-live="name"]')!.textContent, height: Number(root.dataset.height) };
  let newestAt = performance.now() - Number(root.dataset.age) * 1000;

  const figure = (name: string, value: string) => {
    const element = root.querySelector(`[data-live="${name}"]`)!;
    if (element.textContent !== value) element.textContent = value;
  };

  const add = (block: Block, kept: number) => {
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
    figure("validator-label", validatorLabel(network.validators));
    const { reset, arriving } = blockUpdate(network, shown);
    if (reset) row.replaceChildren();
    shown = { name: network.name, height: network.blocks[0]!.height };
    // Finish the arrivals before the next poll. The row grows with a new chain.
    arriving.forEach((block, i) => setTimeout(add, (i * EVERY_MS) / arriving.length, block, network.blocks.length));
  };

  // The row stands still for whoever points at a block, and nobody asks for a hidden page.
  const tick = async () => {
    if (!document.hidden && !row.matches(":hover")) await update().catch(() => { /* The age tells that nothing came. */ });
    tellAge();
    setTimeout(tick, EVERY_MS);
  };
  setTimeout(tick, EVERY_MS);
}
