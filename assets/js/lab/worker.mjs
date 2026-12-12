import { deploy, prepareVM } from "./engine.mjs";

async function start({source, method}) {
  const response = await fetch(new URL("../../vm/xian_vm_core_bg.wasm", import.meta.url));
  if (!response.ok) throw new Error("Could not load Xian VM. Check your connection and retry.");
  await prepareVM(await response.arrayBuffer());
  return deploy(source, method);
}

// One in-memory chain per editor revision. The parent terminates this worker
// on edits, reset, navigation, or deadline, including during synchronous VM work.
let contract;
self.onmessage = async ({ data }) => {
  try {
    contract ??= start(data);
    const call = await contract;
    self.postMessage(call());
  } catch (error) {
    self.postMessage({ error: error.message || String(error) });
  }
};
