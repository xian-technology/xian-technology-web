// @ts-check
import node from "@astrojs/node";
import { defineConfig } from "astro/config";

// Pages are prerendered to plain HTML. Only the live network, the roadmap (Fizzy data) and
// the contact form (SMTP) render on request, served by the standalone Node server.
export default defineConfig({
  site: "https://xian.technology",
  output: "static",
  // The largest contact form takes about 75 KB; the adapter would read up to 1 GB into memory.
  adapter: node({ mode: "standalone", bodySizeLimit: 256 * 1024 }),
  trailingSlash: "never",
  build: { format: "file" },
  devToolbar: { enabled: false },
  // The security headers block a script written into the page. Astro does that to small ones.
  vite: { build: { assetsInlineLimit: 0 } },
  security: {
    // Behind the HTTPS proxy, trust its Host and X-Forwarded-Proto for this domain only, so
    // the request URL matches the browser's Origin and form posts pass the origin check.
    allowedDomains: [{ hostname: "xian.technology", protocol: "https" }],
  },
});
