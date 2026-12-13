import { deploy, prepareVM } from "./engine.mjs";

async function start(source) {
  const response = await fetch(new URL("../../vm/xian_vm_core_bg.wasm", import.meta.url));
  if (!response.ok) throw new Error("Couldn’t load the Xian VM. Check your connection and retry.");
  await prepareVM(await response.arrayBuffer());
  return deploy(source);
}

// One in-memory chain per editor revision. The parent terminates this worker
// on edits, reset, navigation, or deadline, including during synchronous VM work.
let contract;
self.onmessage = async ({ data: { source, method, kwargs, sender } }) => {
  try {
    contract ??= start(source);
    const lab = await contract;
    const outcome = method ? lab.call(method, kwargs, sender) : null;
    self.postMessage({ outcome, state: lab.state() });
  } catch (error) {
    contract = undefined;
    self.postMessage({ error: error.message || String(error) });
  }
};
