// Runs the contracts shown on the homepage through the browser build of the Xian VM.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "vitest";
import { LAB_SOURCE, STEPS, TOKEN_SOURCE } from "../src/data";
import { deploy, prepareVM } from "../public/js/lab/engine.mjs";

it("runs the displayed contracts in the browser VM", async () => {
  await prepareVM(readFileSync("public/vm/xian_vm_core_bg.wasm"));

  // The live lab: constructor seeds the owner, transfers write and emit, failures roll back.
  const lab = deploy(LAB_SOURCE);
  assert.deepEqual(lab.state(), [["balances:alice", 1000]]);

  const sent = lab.call("transfer", { amount: 100, to: "bob" });
  assert.ok(sent.ok && sent.chi > 0);
  assert.deepEqual(sent.writes, [["con_token.balances:alice", 900], ["con_token.balances:bob", 100]]);
  assert.deepEqual(sent.events, [{ event: "Transfer", data: { sender: "alice", to: "bob", amount: 100 } }]);

  for (const [kwargs, sender, message] of [
    [{ amount: 5000, to: "alice" }, "bob", "Not enough balance"],
    [{ amount: -5, to: "bob" }, "alice", "Amount must be positive"],
  ]) {
    const failed = lab.call("transfer", kwargs, sender);
    assert.equal(failed.ok, false);
    assert.match(failed.error, new RegExp(message));
    assert.deepEqual(failed.writes, []);
  }
  assert.equal(lab.call("balance_of", { account: "bob" }).value, 100);
  assert.deepEqual(lab.state(), [["balances:alice", 900], ["balances:bob", 100]]);

  // The annotated token from "Why Python contracts?".
  const token = deploy(TOKEN_SOURCE);
  assert.deepEqual(token.state(), [["balances:alice", 1_000_000]]);
  assert.ok(token.call("transfer", { amount: 1, to: "bob" }).ok);

  // The counter from "Write" in the build steps.
  const counter = deploy(STEPS[0].code);
  assert.equal(counter.call("increment").value, 1);
  assert.equal(counter.call("increment", { by: 2 }).value, 3);
  assert.match(counter.call("increment", { by: 0 }).error, /Count up only/);

  assert.throws(() => deploy("not Python!"));
});
