import * as bindings from "../../vm/xian_vm_core_bg.js";

// Supply the wasm-bindgen imports directly so the static site needs no Wasm bundler.
export async function prepareVM(bytes) {
  const { instance } = await WebAssembly.instantiate(bytes, { "./xian_vm_core_bg.js": bindings });
  bindings.__wbg_set_wasm(instance.exports);
  instance.exports.__wbindgen_start();
}

const environment = { now: { __time__: [2026, 1, 1, 0, 0, 0, 0] }, chain_id: "local" };
const request = { sender: "alice", environment, chi_budget: 100_000 };

function diagnostic(error) {
  // Compiler failures include a newline followed by structured diagnostics.
  if (!error?.startsWith("CompilerError:")) return error;
  const [summary, json] = error.split("\n");
  try {
    const [first] = JSON.parse(json);
    const { start_line, start_column } = first.range;
    return "Line " + start_line + ", column " + start_column + ": " + first.message;
  } catch {
    return summary;
  }
}

function receipt(text) {
  const outcome = JSON.parse(text);
  if (outcome.status !== 0) throw new Error(diagnostic(outcome.error));
  return outcome;
}

export function deploy(source, method) {
  const chain = new bindings.VmChain(JSON.stringify({ environment }));
  const name = "con_example";
  receipt(chain.deploy(JSON.stringify({ ...request, name, source })));
  const call = JSON.stringify({ ...request, contract: name, function: method, kwargs: {} });
  return () => {
    const { result, chi_used } = receipt(chain.call(call));
    return { value: JSON.parse(result), chi: chi_used };
  };
}
