// @ts-check
import node from "@astrojs/node";
import { defineConfig } from "astro/config";

// Pages are prerendered to plain HTML. Only the roadmap (live Fizzy data) and the
// contact form (SMTP) render on request, served by the standalone Node server.
export default defineConfig({
  site: "https://xian.technology",
  output: "static",
  adapter: node({ mode: "standalone" }),
  trailingSlash: "never",
  build: { format: "file" },
  devToolbar: { enabled: false },
  security: {
    // Behind the HTTPS proxy, trust its Host and X-Forwarded-Proto for this domain only, so
    // the request URL matches the browser's Origin and form posts pass the origin check.
    allowedDomains: [{ hostname: "xian.technology", protocol: "https" }],
  },
});
