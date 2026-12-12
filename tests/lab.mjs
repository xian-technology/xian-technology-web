import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prepareVM, deploy } from "../assets/js/lab/engine.mjs";

const binary = readFileSync("assets/vm/xian_vm_core_bg.wasm");
await prepareVM(binary);

for (const [source, method, results] of JSON.parse(readFileSync(0, "utf8"))) {
  const call = deploy(source, method);
  for (const expected of results) {
    const {value, chi} = call();
    assert.equal(value, expected);
    assert.ok(chi > 0);
  }
  assert.equal(deploy(source, method)().value, results[0]);
}

assert.throws(() => deploy("not Python!", "missing"));
assert.throws(() => deploy("@export\ndef go():\n    assert False, 'Stopped'", "go")(), /Stopped/);
assert.throws(() => deploy("def oops:", "increment"), /^Error: Line 1, column 8: invalid syntax/);
