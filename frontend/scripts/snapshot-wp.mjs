// Freezes the public WordPress REST data into app/lib/demo-snapshot.json for static demos.
// Usage: node scripts/snapshot-wp.mjs [baseUrl]   (default: WP_API_URL or http://localhost:10011)
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const base = (process.argv[2] || process.env.WP_API_URL || "http://localhost:10011").replace(/\/+$/, "");
const api = `${base}/wp-json/ask/v1`;

async function get(path) {
  const res = await fetch(`${api}${path}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return res.json();
}

const settings = await get("/settings");
const faqs = (await get("/faqs")).items;

const firstArticles = await get("/articles?per_page=48&page=1");
const articles = [...firstArticles.items];
for (let p = 2; p <= (firstArticles.totalPages || 1); p++) {
  articles.push(...(await get(`/articles?per_page=48&page=${p}`)).items);
}

const first = await get("/properties?per_page=48&page=1");
const properties = [...first.items];
for (let p = 2; p <= first.totalPages; p++) {
  properties.push(...(await get(`/properties?per_page=48&page=${p}`)).items);
}

const out = fileURLToPath(new URL("../app/lib/demo-snapshot.json", import.meta.url));
writeFileSync(out, JSON.stringify({ takenAt: new Date().toISOString(), settings, faqs, articles, properties }, null, 2));
console.log(`Snapshot saved: ${properties.length} properti, ${articles.length} artikel, ${faqs.length} FAQ -> ${out}`);
