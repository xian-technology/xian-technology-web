// The live contract on the homepage. Each editor revision gets its own worker
// and in-memory chain; editing, resetting or leaving the page terminates it.

const TOKEN = /(?<comment>#[^\n]*)|(?<string>"[^"\n]*"|'[^'\n]*')|(?<decorator>@\w+)|\b(?<keyword>def|return|assert|if|elif|else|for|in|not|and|or|import|from|with|as|True|False|None)\b|\b(?<builtin>Hash|Variable|LogEvent|indexed|ctx|int|str|bool|decimal)\b|(?<number>\b\d[\d_.]*\b)|(?<function>\b\w+(?=\())/g;
const FIRST_RUN_TIMEOUT = 20000;  // includes compiling the Wasm VM
const RUN_TIMEOUT = 4000;
const LOG_SIZE = 12;
// Sign, whole and fractional digits without padding zeros. The VM keeps 30 fractional digits.
const NUMBER = /^(-?)(?=\.?\d)0*(\d*)(?:\.(\d{0,30}?)0*)?$/;

// Source split into [kind, text] pairs; plain text has the kind "".
export function tokens(source) {
  const pairs = [];
  let position = 0;
  for (const match of source.matchAll(TOKEN)) {
    if (match.index > position) pairs.push(["", source.slice(position, match.index)]);
    pairs.push([Object.keys(match.groups).find(key => match.groups[key] !== undefined), match[0]]);
    position = match.index + match[0].length;
  }
  pairs.push(["", source.slice(position) + "\n"]);
  return pairs;
}

const CONSTANTS = new Map([[null, "None"], [true, "True"], [false, "False"]]);

// A value as Python writes it. Numbers in the VM's tagged forms show their exact digits.
export function show(value) {
  if (CONSTANTS.has(value)) return CONSTANTS.get(value);
  if (typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(show).join(",")}]`;
  return value.__fixed__ ?? value.__big_int__
    ?? `{${Object.entries(value).map(([key, item]) => `${JSON.stringify(key)}:${show(item)}`).join(",")}}`;
}

// Form text becomes a number when it is one, as the contract's type hints expect. Fractions, and
// ints that a JavaScript number would round, travel in the VM's tagged forms to stay exact.
export function argument(value) {
  const text = value.trim();
  const number = NUMBER.exec(text);
  if (!number) return text;
  const [, sign, whole, fraction] = number;
  if (fraction) return { __fixed__: `${sign}${whole || "0"}.${fraction}` };
  const integer = BigInt(`${sign}${whole || "0"}`);
  return Number.isSafeInteger(Number(integer)) ? Number(integer) : { __big_int__: String(integer) };
}

// Contracts write decimals with a dot, but many phone keypads only offer a comma. A pasted
// "1,000" can mean a thousand, so only a typed comma becomes a dot.
export function keepDot({ target: field, inputType }) {
  if (field.inputMode !== "decimal") return;
  if (!inputType?.startsWith("insert") || inputType.startsWith("insertFrom")) return;
  const caret = field.selectionStart;
  if (field.value[caret - 1] === ",") field.setRangeText(".", caret - 1, caret, "end");
}

export const signature = (sender, method, kwargs) =>
  `${sender} → ${method}(${Object.entries(kwargs).map(([k, v]) => `${k}=${show(v)}`).join(", ")})`;

// What the log says about one call: a worker error, a failed call or a committed one.
export function report({ outcome, error }) {
  if (error) return { failed: true, status: "not deployed", lines: [["error", error]] };
  if (!outcome.ok) {
    return {
      failed: true,
      status: `failed · ${outcome.chi} chi`,
      lines: [["error", outcome.error], ["state", "unchanged, every write rolled back"]],
    };
  }
  return {
    failed: false,
    status: `ok · ${outcome.chi} chi`,
    lines: [
      ["returns", show(outcome.value)],
      ...outcome.writes.map(([key, value]) => ["write", `${key.replace(/^[^.]+\./, "")} = ${show(value)}`]),
      ...outcome.events.map(({ event, data }) => ["event", `${event} ${show(data)}`]),
    ],
  };
}

// State rows marked as changed against the previous snapshot, plus the new snapshot.
export function compare(previous, state) {
  const next = new Map(state.map(([key, value]) => [key, JSON.stringify(value)]));
  return { rows: state.map(([key, value]) => [key, value, previous.get(key) !== next.get(key)]), next };
}

function element(tag, text, className = "") {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function note(text) {
  const tr = element("tr");
  const td = element("td", text);
  td.colSpan = 2;
  tr.append(td);
  return tr;
}

function stateRow([key, value, changed]) {
  const tr = element("tr", undefined, changed ? "changed" : "");
  tr.append(element("td", key), element("td", show(value)));
  return tr;
}

function logEntry(title, { failed, status, lines }) {
  const item = element("li", undefined, failed ? "error" : "");
  const heading = element("strong", title);
  heading.append(element("span", status));
  item.append(heading);
  for (const [label, text] of lines) {
    const row = element("div");
    row.append(element("em", label), " ", text);
    item.append(row);
  }
  return item;
}

function replay(node, className) {
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
}

export function startLab(lab) {
  const session = new Lab(lab);
  return () => session.dispose();
}

class Lab {
  constructor(lab) {
    this.lab = lab;
    this.input = lab.querySelector("textarea");
    this.view = lab.querySelector(".editor pre code");
    this.log = lab.querySelector(".log");
    this.table = lab.querySelector(".state tbody");
    this.stamp = lab.querySelector(".stamp");
    this.original = this.input.defaultValue;
    this.sender = "alice";
    this.previous = new Map();
    this.listeners = [
      [this.input, "input", () => this.edited()],
      [this.input, "scroll", () => this.view.parentElement.scrollTo(this.input.scrollLeft, this.input.scrollTop)],
      [lab, "input", event => keepDot(event)],
      [lab, "submit", event => this.submit(event)],
      [lab, "click", event => this.click(event)],
      [lab, "keydown", event => this.keys(event)],
    ];
    this.listeners.forEach(([target, type, handler]) => target.addEventListener(type, handler));
    this.edited();
  }

  dispose() {
    this.stop();
    this.listeners.forEach(([target, type, handler]) => target.removeEventListener(type, handler));
  }

  busy(disabled) {
    this.lab.querySelectorAll(".call .run").forEach(button => (button.disabled = disabled));
  }

  stop() {
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = undefined;
    this.busy(false);
  }

  edited() {
    this.stop();
    this.view.replaceChildren(...tokens(this.input.value)
      .map(([kind, text]) => (kind ? element("span", text, `t-${kind}`) : text)));
    this.previous = new Map();
    this.table.replaceChildren(note("Run a call to deploy the contract."));
  }

  run(method, kwargs) {
    const title = signature(this.sender, method, kwargs);
    const starting = !this.worker;
    this.busy(true);
    this.worker ??= new Worker(new URL("./worker.mjs", import.meta.url), { type: "module" });
    this.worker.onerror = () => this.finish(title, { error: "Couldn’t start the Xian VM. Please retry." });
    this.worker.onmessage = ({ data }) => this.finish(title, data);
    this.timer = setTimeout(() => this.finish(title, { error: "Execution timed out. Please retry." }),
      starting ? FIRST_RUN_TIMEOUT : RUN_TIMEOUT);
    this.worker.postMessage({ source: this.input.value, method, kwargs, sender: this.sender });
  }

  finish(title, result) {
    clearTimeout(this.timer);
    this.busy(false);
    const summary = report(result);
    this.log.prepend(logEntry(title, summary));
    while (this.log.children.length > LOG_SIZE) this.log.lastChild.remove();
    if (!summary.failed && result.outcome.writes.length) replay(this.stamp, "show");
    if (result.state) this.showState(result.state);
    if (result.error) this.stop();
  }

  showState(state) {
    const { rows, next } = compare(this.previous, state);
    this.table.replaceChildren(...(rows.length ? rows.map(stateRow) : [note("No stored values yet.")]));
    this.previous = next;
  }

  submit(event) {
    const form = event.target.closest(".call");
    if (!form) return;
    event.preventDefault();
    this.run(form.dataset.method, Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, argument(v)])));
  }

  setSender(name) {
    this.sender = name;
    this.lab.querySelectorAll(".segmented button")
      .forEach(button => button.setAttribute("aria-pressed", String(button.value === name)));
  }

  reset() {
    this.input.value = this.original;
    this.log.replaceChildren();
    this.edited();
  }

  // A preset fills a call form and runs it, e.g. an overspend that must fail.
  preset(json) {
    const { sender, method, ...kwargs } = JSON.parse(json);
    this.setSender(sender);
    const form = this.lab.querySelector(`.call[data-method="${method}"]`);
    for (const [name, value] of Object.entries(kwargs)) form.elements[name].value = value;
    form.requestSubmit();
  }

  click(event) {
    const button = event.target.closest("button");
    if (button?.closest(".segmented")) this.setSender(button.value);
    else if (button?.matches(".reset")) this.reset();
    else if (button?.dataset.preset) this.preset(button.dataset.preset);
  }

  keys(event) {
    if (!(event.metaKey || event.ctrlKey) || event.key !== "Enter") return;
    event.preventDefault();
    this.lab.querySelector(".call").requestSubmit();
  }
}
