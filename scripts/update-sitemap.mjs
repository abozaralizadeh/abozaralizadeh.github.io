// Rebuilds sitemap.xml and robots.txt for the whole abozaralizadeh.github.io domain.
//
// Search engines read robots.txt only at the domain root, so the project sites that GitHub Pages
// serves under it (https://abozaralizadeh.github.io/<repo>/) are found through this file and the
// root sitemap, never through their own robots.txt.
//
// - The home page and every project page the home page links to go into sitemap.xml, with the
//   date each was last deployed (the Last-Modified header GitHub Pages sends) as <lastmod>.
//   The home page uses the date of the last commit that changed index.html.
// - A project page that answers with anything but 200 is left out. A page that can't be checked
//   at all (a network error) keeps the entry it already had, so a bad run never empties the file.
// - A project that publishes its own sitemap.xml gets a "Sitemap:" line in robots.txt.
//
// Run: node scripts/update-sitemap.mjs   (the daily "Update contributions chart" workflow runs it too)

import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const ORIGIN = "https://abozaralizadeh.github.io";
const HOME = `${ORIGIN}/`;

const html = await readFile("index.html", "utf8");
const projects = [...new Set(
  [...html.matchAll(/https:\/\/abozaralizadeh\.github\.io\/([A-Za-z0-9._-]+)\//g)]
    .map((m) => m[1])
    .filter((name) => name !== "assets" && name !== "data" && name !== "scripts"),
)].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));

const day = (d) => new Date(d).toISOString().slice(0, 10);

function homeLastmod() {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", "index.html"], { encoding: "utf8" }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch {}
  return day(Date.now());
}

async function check(url) {
  try {
    const res = await fetch(url, { method: "HEAD", redirect: "manual" });
    return { ok: res.status === 200, status: res.status, lastModified: res.headers.get("last-modified") };
  } catch (err) {
    console.warn(`[sitemap] could not check ${url}: ${err.cause?.code || err.message}`);
    return { ok: false, status: null, lastModified: null };
  }
}

// What the files say now, for pages that can't be checked on this run.
const read = (f) => readFile(f, "utf8").catch(() => "");
const previous = new Map(
  [...(await read("sitemap.xml")).matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => [m[1], m[2] || null]),
);
const previousSubSitemaps = new Set(
  [...(await read("robots.txt")).matchAll(/^Sitemap: (\S+)$/gm)].map((m) => m[1]).filter((u) => u !== `${ORIGIN}/sitemap.xml`),
);

const entries = [{ loc: HOME, lastmod: homeLastmod() }];
const subSitemaps = [];
let unchecked = 0;
for (const name of projects) {
  const url = `${ORIGIN}/${name}/`;
  const page = await check(url);
  if (page.status === null) {
    unchecked++;
    if (previous.has(url)) entries.push({ loc: url, lastmod: previous.get(url) });
    if (previousSubSitemaps.has(`${url}sitemap.xml`)) subSitemaps.push(`${url}sitemap.xml`);
    continue;
  }
  if (!page.ok) {
    console.warn(`[sitemap] leaving out ${url}: it answers ${page.status}`);
    continue;
  }
  entries.push({ loc: url, lastmod: page.lastModified ? day(page.lastModified) : null });
  const sub = await check(`${url}sitemap.xml`);
  if (sub.ok || (sub.status === null && previousSubSitemaps.has(`${url}sitemap.xml`))) subSitemaps.push(`${url}sitemap.xml`);
}
if (projects.length && unchecked === projects.length) {
  console.warn("[sitemap] no project page could be checked (network?): files left as they are");
  process.exit(0);
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries.map((e) => `  <url><loc>${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}</url>`),
  "</urlset>",
  "",
].join("\n");

const robots = [
  "User-agent: *",
  "Allow: /",
  "",
  `Sitemap: ${ORIGIN}/sitemap.xml`,
  ...subSitemaps.map((u) => `Sitemap: ${u}`),
  "",
].join("\n");

await writeFile("sitemap.xml", sitemap);
await writeFile("robots.txt", robots);
console.log(`[sitemap] ${entries.length} pages, ${subSitemaps.length} project sitemaps`);
