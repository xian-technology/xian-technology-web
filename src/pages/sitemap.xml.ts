// The public pages, for search engines. The 404 page is left out on purpose.
import type { APIRoute } from "astro";

const PAGES = ["/", "/use", "/build", "/network", "/about", "/roadmap", "/contact"];

export const GET: APIRoute = ({ site }) => {
  const urls = PAGES.map(path => `<url><loc>${new URL(path, site)}</loc></url>`).join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
