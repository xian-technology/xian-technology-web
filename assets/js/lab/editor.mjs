const tokens = /(#[^\n]*|"[^"\n]*"|'[^'\n]*'|@export|\b(?:def|return|not|if|else|assert|True|False|Variable|int|bool|str|\d+)\b)/g;

function highlight(input) {
  const view = input.previousElementSibling;
  const parts = (input.value + "\n").split(tokens);
  view.replaceChildren(...parts.map((part, i) => {
    if (!(i % 2)) return part;
    const token = document.createElement("span");
    token.textContent = part;
    token.className = /^[A-Z0-9]/.test(part) ? "literal" : "keyword";
    return token;
  }));
  view.scrollTop = input.scrollTop;
  view.scrollLeft = input.scrollLeft;
  input.parentElement.classList.add("highlighted");
}

export function setupEditor(input) {
  const root = input.closest(".example");
  const output = root.querySelector("output");
  const run = root.querySelector(".step");
  let worker, timer;

  function stop() {
    clearTimeout(timer);
    worker?.terminate();
    worker = undefined;
    run.disabled = false;
  }

  function edit() {
    stop();
    highlight(input);
    output.textContent = "Ready to run";
    output.classList.remove("error");
  }

  function display({ value, chi, error }) {
    clearTimeout(timer);
    run.disabled = false;
    output.classList.toggle("error", Boolean(error));
    if (error) {
      stop();
      output.textContent = error;
      return;
    }
    const result = typeof value === "boolean" ? (value ? "True" : "False") : JSON.stringify(value);
    output.textContent = run.value + "() → " + result + "  ·  " + chi + " Chi";
  }

  run.onclick = () => {
    const loading = !worker;
    run.disabled = true;
    output.classList.remove("error");
    output.textContent = loading ? "Starting the local VM…" : "Running…";
    try {
      if (loading) {
        worker = new Worker(new URL("./worker.mjs", import.meta.url), { type: "module" });
        worker.onmessage = ({ data }) => display(data);
        worker.onerror = () => display({ error: "Couldn’t load the VM. Please retry." });
      }
      timer = setTimeout(() => display({ error: "Execution timed out. Please retry." }),
        loading ? 20000 : 3000);
      worker.postMessage({ source: input.value, method: run.value });
    } catch (error) {
      display({ error: error.message });
    }
  };
  root.querySelector(".reset").onclick = () => {
    input.value = input.defaultValue;
    edit();
  };
  input.oninput = edit;
  input.onscroll = () => {
    input.previousElementSibling.scrollTo(input.scrollLeft, input.scrollTop);
  };
  input.onkeydown = event => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      run.click();
    }
  };
  edit();
  return stop;
}

export async function copy(button) {
  const input = button.closest(".example")?.querySelector("textarea");
  const prompt = button.previousElementSibling;
  const original = [...button.childNodes];
  button.disabled = true;
  try {
    await navigator.clipboard.writeText(input ? input.value : prompt.textContent);
    button.textContent = "Copied";
  } catch {
    if (input) input.select();
    else window.getSelection().selectAllChildren(prompt);
    button.textContent = "Copy manually";
  }
  setTimeout(() => {
    button.replaceChildren(...original);
    button.disabled = false;
  }, 1600);
}
