Xian VM browser runtime, @xian-tech/vm 0.3.1
Source: https://github.com/xian-technology/xian-contracting/tree/3d79db92fc9b0b318b332664e94e84700df02088/packages/xian-vm-core/npm

To refresh, run npm ci and npm run build in that package at the intended
revision. Copy dist/xian_vm_core_bg.js and dist/xian_vm_core_bg.wasm here
together with LICENSE and THIRD_PARTY_NOTICES.txt. Keep the two generated
files paired. The site supplies the WebAssembly imports in js/lab/engine.mjs.
Run uv run pytest tests/test_lab.py and try both contracts in the browser.
