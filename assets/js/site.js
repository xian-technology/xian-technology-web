// Behaviour for the static site. Reflex keeps one document alive across routes,
// so components mount when their element appears and dispose when it leaves.

const reduced = matchMedia("(prefers-reduced-motion: reduce)");

const mounts = [
  [".hero-art", el => import("./hero.mjs").then(m => m.startBlocks(el, reduced.matches))],
  [".lab", el => import("./lab/ui.mjs").then(m => m.startLab(el))],
  [".site", startSite],
];
const active = new Map();

function refresh() {
  for (const [selector, setup] of mounts) {
    const el = document.querySelector(selector);
    const current = active.get(selector);
    if (current?.el === el) continue;
    current?.dispose.then(stop => stop?.());
    active.delete(selector);
    if (el) active.set(selector, { el, dispose: Promise.resolve(setup(el)) });
  }
}
new MutationObserver(refresh).observe(document.documentElement, { childList: true, subtree: true });
refresh();

// Reveal sections as they enter the viewport. Content stays in the DOM, and
// without JavaScript or with reduced motion it is simply shown.
function startSite(site) {
  // Content already on screen stays put; only what is below the fold waits to be revealed.
  const fold = innerHeight * 0.92;
  site.querySelectorAll("[data-reveal]").forEach(el => {
    if (el.getBoundingClientRect().top < fold) el.classList.add("in");
  });
  if (!reduced.matches) site.classList.add("motion");
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in");
      reveal.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  const watch = () => site.querySelectorAll("[data-reveal]:not(.in)").forEach(el => reveal.observe(el));
  const content = new MutationObserver(watch);
  content.observe(site, { childList: true, subtree: true });
  watch();

  const header = site.querySelector(".site-header");
  const onScroll = () => header?.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  return () => {
    reveal.disconnect();
    content.disconnect();
    removeEventListener("scroll", onScroll);
  };
}

// Clicks are delegated so they keep working when Reflex swaps pages.
document.addEventListener("click", event => {
  const target = event.target.closest("button, a");
  if (!target) return;
  if (target.matches("[role=tab]")) return selectTab(target);
  if (target.matches(".copy")) return copy(target);
  if (target.matches(".menu-button")) return toggleMenu(target);
  if (target.closest("#site-nav")) toggleMenu(document.querySelector(".menu-button"), false);
  if (target.dataset.view) setView(target.dataset.view);
});

function toggleMenu(button, open = button.getAttribute("aria-expanded") !== "true") {
  if (!button) return;
  button.setAttribute("aria-expanded", String(open));
  button.closest(".site-header").classList.toggle("nav-open", open);
}

function selectTab(tab) {
  const list = tab.closest("[role=tablist]");
  for (const other of list.querySelectorAll("[role=tab]")) {
    const selected = other === tab;
    other.setAttribute("aria-selected", String(selected));
    other.tabIndex = selected ? 0 : -1;
    document.getElementById(other.getAttribute("aria-controls")).hidden = !selected;
  }
}

document.addEventListener("keydown", event => {
  const tab = event.target.closest?.("[role=tab]");
  if (!tab || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
  const tabs = [...tab.closest("[role=tablist]").querySelectorAll("[role=tab]")];
  const step = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
  const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
  event.preventDefault();
  next.focus();
  selectTab(next);
});

async function copy(button) {
  const code = button.parentElement.querySelector("code");
  const label = button.querySelector("span");
  try {
    await navigator.clipboard.writeText(code.textContent);
    label.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(code);
    label.textContent = "Press ⌘C";
  }
  button.classList.add("done");
  setTimeout(() => {
    label.textContent = "Copy";
    button.classList.remove("done");
  }, 1600);
}

// Pointing at an explanation highlights its line in the listing above it.
function annotate(event) {
  const list = event.target.closest?.(".notes");
  if (!list) return;
  const panel = list.closest("[role=tabpanel]");
  const code = panel.querySelector(".code");
  const note = event.target.closest(".notes li");
  const lit = note !== null && (event.type === "mouseover" || event.type === "focusin");
  if (lit) code.style.setProperty("--hl", note.dataset.line);
  code.classList.toggle("lit", lit);
  panel.querySelectorAll(".notes li").forEach(li => li.classList.toggle("on", lit && li === note));
}
for (const type of ["mouseover", "mouseout", "focusin", "focusout"]) document.addEventListener(type, annotate);

// The ecosystem cards catch a soft light where the pointer is.
document.addEventListener("pointermove", event => {
  const card = event.target.closest?.(".project");
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${event.clientX - box.left}px`);
  card.style.setProperty("--my", `${event.clientY - box.top}px`);
}, { passive: true });

// Agent view: the same site as an agent reads it, from /llms.txt.
let guide;
function setView(view) {
  const dialog = document.getElementById("agent-view");
  document.querySelectorAll(".audience").forEach(group => {
    group.classList.toggle("agent", view === "agent");
    group.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
  });
  if (!dialog) return;
  if (view === "human") return dialog.open && dialog.close();
  if (!dialog.open) dialog.showModal();
  dialog.addEventListener("close", () => setView("human"), { once: true });
  guide ??= fetch("/llms.txt").then(response => {
    if (!response.ok) throw new Error(response.statusText);
    return response.text();
  });
  guide.then(text => render(dialog.querySelector("pre code"), text),
    () => { guide = undefined; dialog.querySelector("pre code").textContent = "Couldn’t load /llms.txt. Please retry."; });
}

function render(target, text) {
  if (target.dataset.rendered) return;
  target.dataset.rendered = "1";
  target.replaceChildren(...text.split("\n").flatMap(line => [styled(line), "\n"]));
  if (reduced.matches) return;
  const lines = [...target.children];
  lines.forEach(line => (line.style.opacity = "0"));
  lines.forEach((line, i) => setTimeout(() => (line.style.opacity = ""), Math.min(i * 14, 900)));
}

function styled(line) {
  const span = document.createElement("span");
  if (line.startsWith("#")) span.className = "h";
  else if (line.startsWith(">")) span.className = "q";
  for (const [i, part] of line.split(/(\[[^\]]+\]\([^)]+\))/).entries()) {
    if (i % 2 === 0) {
      span.append(part);
      continue;
    }
    const link = document.createElement("span");
    link.className = "l";
    link.textContent = part;
    span.append(link);
  }
  return span;
}
