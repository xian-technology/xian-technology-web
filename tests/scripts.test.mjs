// Behaviour of the homepage scripts that does not need a browser.
import assert from "node:assert/strict";
import { it } from "vitest";
import { COLUMNS, placeBlocks, pose, progress, push } from "../src/scripts/hero.mjs";
import { argument, compare, keepDot, report, show, signature, tokens } from "../public/js/lab/ui.mjs";

it("assembles, pushes and seals the hero blocks", () => {
  // Hero: blocks fill exactly the cells inside the mark and fly in from the bottom left.
  const size = 460;
  const cell = size / COLUMNS;
  const blocks = placeBlocks(size, (x, y) => x < size / 2 && y < size / 2, () => 0.5);
  assert.equal(blocks.length, (COLUMNS / 2) ** 2);
  assert.ok(blocks.every(b => b.tx < size / 2 && b.ty < size / 2));
  const [topLeft] = blocks;
  const bottomLeft = blocks.at(-COLUMNS / 2);
  assert.ok(bottomLeft.delay < topLeft.delay, "the assembly starts at the bottom left");

  assert.equal(progress(topLeft, 0, true), 1);
  assert.equal(progress(topLeft, topLeft.delay, false), 0);
  assert.equal(progress(topLeft, topLeft.delay + 5000, false), 1);

  const settled = { ...topLeft };
  const home = pose(settled, settled.delay + 5000, { size, cell, still: true });
  assert.deepEqual([home.x, home.y, home.alpha], [settled.tx, settled.ty, 1]);
  assert.equal(home.sealed, false);

  // The pointer pushes a block away from itself, and the spring brings it back.
  const pushed = { ...topLeft };
  push(pushed, { x: pushed.tx - 4, y: pushed.ty }, cell * 3.2);
  assert.ok(pushed.dx > 0);
  for (let frame = 0; frame < 400; frame++) push(pushed, { x: -1e4, y: -1e4 }, cell * 3.2);
  assert.ok(Math.abs(pushed.dx) < 1e-3);

  // Every cell of a full mark gets a block, each starting on a ring around the centre.
  const full = placeBlocks(size, () => true, () => 0);
  assert.equal(full.length, COLUMNS ** 2);
  assert.ok(full.every(b => b.tx > 0 && b.tx < size && b.ty > 0 && b.ty < size));
  for (const r of [0, 1]) {
    const [b] = placeBlocks(size, () => true, () => r);
    const reach = Math.hypot(b.sx - size / 2, b.sy - size / 2);
    assert.ok(Math.abs(reach - size * (0.45 + 0.5 * r)) < 1e-9, "blocks start 0.45–0.95 of the size from the centre");
    assert.deepEqual([b.dx, b.dy, b.vx, b.vy, b.lit], [0, 0, 0, 0, 0]);
  }
  const latest = placeBlocks(size, () => true, () => 1).reduce((most, b) => Math.max(most, b.delay), 0);
  assert.ok(latest <= 960, "the whole mark has started moving within a second");

  // Halfway home a block sits between its start and its cell, and grows as it lands.
  const flying = { ...topLeft };
  const early = pose({ ...flying }, flying.delay + 100, { size, cell, still: false });
  const mid = pose(flying, flying.delay + 160, { size, cell, still: false });
  assert.ok(mid.alpha > early.alpha && mid.side > early.side);
  assert.ok(Math.min(flying.sx, flying.tx) < mid.x && mid.x < Math.max(flying.sx, flying.tx));

  // The commit wave seals every block once per cycle; a still hero never animates.
  for (const b of [topLeft, bottomLeft, blocks.at(-1)]) {
    const lit = [];
    for (let t = 5000; t < 5000 + 4200; t += 16) lit.push(pose({ ...b }, t, { size, cell, still: false }).sealed);
    assert.ok(lit.includes(true) && lit.includes(false));
  }
  const still = pose({ ...topLeft }, 7000, { size, cell, still: true });
  assert.equal(still.sealed, false);
  assert.equal(still.y, topLeft.ty);

  // The push fades with distance and stops at the radius, on both axes.
  const near = { ...topLeft };
  const far = { ...topLeft };
  const outside = { ...topLeft };
  push(near, { x: near.tx, y: near.ty - 2 }, cell * 3);
  push(far, { x: far.tx, y: far.ty - cell * 2 }, cell * 3);
  push(outside, { x: outside.tx, y: outside.ty - cell * 3 }, cell * 3);
  assert.ok(near.dy > far.dy && far.dy > 0);
  assert.deepEqual([outside.dx, outside.dy], [0, 0]);
  const centred = { ...topLeft };
  push(centred, { x: centred.tx, y: centred.ty }, cell * 3);
  assert.ok(Number.isFinite(centred.dx) && Number.isFinite(centred.dy), "a pointer dead centre cannot break a block");
});

it("turns a typed comma into a dot and leaves pasted text alone", () => {
  const edit = (inputMode, value, caret, inputType = "insertText") => {
    const target = {
      inputMode, value, selectionStart: caret,
      setRangeText(text, start, end) { this.value = this.value.slice(0, start) + text + this.value.slice(end); },
    };
    keepDot({ target, inputType });
    return target.value;
  };
  assert.equal(edit("decimal", "12,", 3), "12.");
  assert.equal(edit("decimal", "12,5", 3, "insertCompositionText"), "12.5");

  // "1,000" can mean a thousand, so the form's pattern refuses it instead.
  assert.equal(edit("decimal", "1,", 2, "insertFromPaste"), "1,");
  assert.equal(edit("decimal", "1,", 2, "deleteContentBackward"), "1,");
  assert.equal(edit("decimal", "1,0", 3), "1,0");
  assert.equal(edit("decimal", "1,", 2, null), "1,");
  assert.equal(edit("", "a,", 2), "a,");
});

it("formats what the lab shows", () => {
  // The editor highlighter keeps every character and labels the Python it knows.
  const source = '@export\ndef go(n: int = 1):  # hi\n    return "x"';
  const pairs = tokens(source);
  assert.equal(pairs.map(([, text]) => text).join(""), source + "\n");
  assert.ok(pairs.every(([, text]) => text !== ""), "no empty fragments between adjacent tokens");
  assert.deepEqual(tokens("  x = 1")[0], ["", "  x = "]);
  assert.deepEqual(Object.fromEntries(pairs.filter(([kind]) => kind)), {
    decorator: "@export", keyword: "return", function: "go", builtin: "int",
    number: "1", comment: "# hi", string: '"x"',
  });

  assert.deepEqual([show(null), show(true), show(false), show(5), show("bob")], ["None", "True", "False", "5", '"bob"']);
  assert.deepEqual([argument(" 100 "), argument("-5"), argument("bob"), argument("1.2.3")], [100, -5, "bob", "1.2.3"]);
  // Fractions travel in the VM's exact decimal form, never as a JavaScript number.
  assert.deepEqual([" 12.5 ", "-0.5", ".5", "-.5"].map(argument), ["12.5", "-0.5", "0.5", "-0.5"].map(digits => ({ __fixed__: digits })));
  // The VM takes one spelling per number, so padding is dropped before the call.
  assert.deepEqual(["1.50", "007.5", "100.0", "5.", "-0.0", "0"].map(argument),
    [{ __fixed__: "1.5" }, { __fixed__: "7.5" }, 100, 5, 0, 0]);
  assert.deepEqual(["", ".", "-", "-.", "1e5"].map(argument), ["", ".", "-", "-.", "1e5"]);
  const smallest = `0.${"0".repeat(29)}1`;
  assert.deepEqual(argument(smallest), { __fixed__: smallest });
  assert.equal(argument(`${smallest}1`), `${smallest}1`, "the VM keeps 30 fractional digits");
  assert.equal(show(argument("0.000000000000000001")), "0.000000000000000001");
  assert.equal(show({ to: "bob", amounts: [argument("12.5"), 3], memo: null }), '{"to":"bob","amounts":[12.5,3],"memo":None}');
  // An int a JavaScript number would round keeps every digit.
  assert.deepEqual(argument("99999999999999999999"), { __big_int__: "99999999999999999999" });
  assert.equal(argument("9007199254740991"), Number.MAX_SAFE_INTEGER);
  assert.equal(show(argument("99999999999999999999")), "99999999999999999999");
  assert.equal(signature("alice", "transfer", { amount: 100, to: "bob" }), 'alice → transfer(amount=100, to="bob")');

  assert.deepEqual(report({ error: "boom" }), { failed: true, status: "not deployed", lines: [["error", "boom"]] });
  assert.deepEqual(report({ outcome: { ok: false, chi: 85, error: "Not enough balance" } }), {
    failed: true,
    status: "failed · 85 chi",
    lines: [["error", "Not enough balance"], ["state", "unchanged, every write rolled back"]],
  });
  assert.deepEqual(report({
    outcome: {
      ok: true, chi: 162, value: null,
      writes: [["con_token.balances:bob", { __fixed__: "12.5" }]],
      events: [{ event: "Transfer", data: { to: "bob", amount: { __fixed__: "12.5" } } }],
    },
  }), {
    failed: false,
    status: "ok · 162 chi",
    lines: [["returns", "None"], ["write", "balances:bob = 12.5"], ["event", 'Transfer {"to":"bob","amount":12.5}']],
  });

  const first = compare(new Map(), [["balances:alice", 1000]]);
  assert.deepEqual(first.rows, [["balances:alice", 1000, true]]);
  const second = compare(first.next, [["balances:alice", 900], ["balances:bob", 100]]);
  assert.deepEqual(second.rows.map(([, , changed]) => changed), [true, true]);
  assert.deepEqual(compare(second.next, [["balances:alice", 900]]).rows, [["balances:alice", 900, false]]);
});
