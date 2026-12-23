// Behaviour for the static pages: reveals, the header, tabs, copy buttons, the theme and the
// agent view. Every section is readable without it.

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const site = document.querySelector(".site");
const hero = document.querySelector(".hero-art");
const lab = document.querySelector(".lab");

if (site) startSite(site);
if (hero) import("./hero.mjs").then(m => m.startBlocks(hero, reduced.matches));
// The lab ships unbundled from /js/lab/ so its worker and the WebAssembly VM keep fixed URLs
// that match the published npm files. The address is resolved at runtime because the bundler
// must leave it alone.
const LAB = new URL("/js/lab/ui.mjs", location.origin).href;
if (lab) import(/* @vite-ignore */ LAB).then(m => m.startLab(lab));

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
  site.querySelectorAll("[data-reveal]:not(.in)").forEach(el => reveal.observe(el));

  const header = site.querySelector(".site-header");
  const onScroll = () => header?.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

document.addEventListener("click", event => {
  const target = event.target.closest("button, a");
  if (!event.target.closest(".site-header")) toggleMenu(menuButton(), false);
  // The dialog's panel covers it, so a click on the dialog itself landed on the backdrop.
  if (event.target.matches("#agent-view")) return setView("human");
  if (!target) return;
  if (target.matches("[role=tab]")) return selectTab(target);
  if (target.matches(".copy")) return copy(target);
  if (target.matches(".menu-button")) return toggleMenu(target);
  if (target.matches(".theme-toggle")) return toggleTheme();
  if (target.closest("#site-nav")) toggleMenu(menuButton(), false);
  if (target.dataset.view) setView(target.dataset.view);
});

// The head script applied the saved or system theme; a choice made here is remembered.
function toggleTheme() {
  const root = document.documentElement;
  const dark = !root.classList.contains("dark");
  root.classList.toggle("dark", dark);
  root.classList.toggle("light", !dark);
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch { /* Storage is blocked: the choice lasts for this page. */ }
}

const menuButton = () => document.querySelector(".menu-button");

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
  if (event.key !== "Escape" || menuButton()?.getAttribute("aria-expanded") !== "true") return;
  toggleMenu(menuButton(), false);
  menuButton().focus();
});

// Which tab a key moves to, from the current index and the number of tabs.
const TAB_KEYS = {
  ArrowLeft: (i, n) => (i - 1 + n) % n, ArrowUp: (i, n) => (i - 1 + n) % n,
  ArrowRight: (i, n) => (i + 1) % n, ArrowDown: (i, n) => (i + 1) % n,
  Home: () => 0, End: (_, n) => n - 1,
};
document.addEventListener("keydown", event => {
  const tab = event.target.closest?.("[role=tab]");
  const move = TAB_KEYS[event.key];
  if (!tab || !move) return;
  const tabs = [...tab.closest("[role=tablist]").querySelectorAll("[role=tab]")];
  const next = tabs[move(tabs.indexOf(tab), tabs.length)];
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
    label.textContent = /Mac|iP/.test(navigator.platform) ? "Press ⌘C" : "Press Ctrl+C";
  }
  button.classList.add("copied");
  setTimeout(() => {
    label.textContent = "Copy";
    button.classList.remove("copied");
  }, 1600);
}

// Pointing at an explanation highlights its line in the listing above it.
function annotate(event) {
  const list = event.target.closest?.(".notes");
  if (!list) return;
  const code = list.parentElement.querySelector(".code");
  const note = event.target.closest(".notes li");
  const lit = note !== null && (event.type === "mouseover" || event.type === "focusin");
  if (lit) code.style.setProperty("--hl", note.dataset.line);
  code.classList.toggle("lit", lit);
  list.querySelectorAll("li").forEach(li => li.classList.toggle("on", lit && li === note));
}
for (const type of ["mouseover", "mouseout", "focusin", "focusout"]) document.addEventListener(type, annotate);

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
