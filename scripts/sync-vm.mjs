import { copyFileSync } from "node:fs";
import { basename, join } from "node:path";

const vm = "node_modules/@xian-tech/vm";
for (const file of [
  "dist/xian_vm_core_bg.js",
  "dist/xian_vm_core_bg.wasm",
  "LICENSE",
  "THIRD_PARTY_NOTICES.txt",
]) {
  copyFileSync(join(vm, file), join("public/vm", basename(file)));
}
