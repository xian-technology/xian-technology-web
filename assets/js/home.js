import { setupEditor, copy } from "./lab/editor.mjs";
import { startScene } from "./scene.mjs";

document.addEventListener("click", event => {
  const button = event.target.closest(".lab .copy, .prompts .copy");
  if (button) copy(button);
});

// Reflex keeps the document alive across routes. Dispose the old worker and
// animation whenever navigation or a tab change replaces their DOM nodes.
function lifecycle(selector, setup) {
  let current, dispose;
  return () => {
    const next = document.querySelector(selector);
    if (current === next) return;
    dispose?.();
    current = next;
    dispose = next ? setup(next) : undefined;
  };
}

const scene = lifecycle(".journey", startScene);
const lab = lifecycle(".example:not([hidden]) textarea", setupEditor);
function refresh() {
  scene();
  lab();
}
new MutationObserver(refresh).observe(document.body, {
  childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"],
});
refresh();
