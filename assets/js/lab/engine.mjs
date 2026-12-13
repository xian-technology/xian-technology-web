import * as bindings from "../../vm/xian_vm_core_bg.js";

// Supply the wasm-bindgen imports directly so the static site needs no Wasm bundler.
export async function prepareVM(bytes) {
  const { instance } = await WebAssembly.instantiate(bytes, { "./xian_vm_core_bg.js": bindings });
  bindings.__wbg_set_wasm(instance.exports);
  instance.exports.__wbindgen_start();
}

const environment = { now: { __time__: [2026, 1, 1, 0, 0, 0, 0] }, chain_id: "local" };

const wire = text => (text == null ? null : JSON.parse(text));

function summarize(text) {
  const outcome = JSON.parse(text);
  return {
    ok: outcome.status === 0,
    value: outcome.status === 0 ? wire(outcome.result) : null,
    error: outcome.error,
    chi: outcome.chi_used,
    writes: outcome.writes.map(([key, value]) => [key, wire(value)]),
    events: outcome.events.map(({ event, data, data_indexed }) => ({
      event,
      data: { ...wire(data_indexed), ...wire(data) },
    })),
  };
}

// One in-memory chain holding one deployed contract. `owner` deploys it, so
// the constructor sees `ctx.caller == owner`.
export function deploy(source, { name = "con_token", owner = "alice" } = {}) {
  const chain = new bindings.VmChain(JSON.stringify({ environment }));
  const request = { sender: owner, environment, chi_budget: 100_000 };
  const deployment = summarize(chain.deploy(JSON.stringify({ ...request, name, source })));
  if (!deployment.ok) throw new Error(deployment.error);
  return {
    call(method, kwargs = {}, sender = owner) {
      const call = { sender, environment, chi_budget: 100_000, contract: name, function: method, kwargs };
      return summarize(chain.call(JSON.stringify(call)));
    },
    // Public contract state, without the runtime's `__metadata__` keys.
    state() {
      return JSON.parse(chain.items(`${name}.`))
        .filter(([key]) => !key.startsWith(`${name}.__`))
        .map(([key, value]) => [key.slice(name.length + 1), wire(value)]);
    },
  };
}
