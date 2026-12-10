import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { serviceOrder, translations } from "../translations.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "dist");
const locales = Object.keys(translations);
const routeSuffixes = [
  "",
  "about",
  "services",
  "demonstrations",
  "work",
  "contact",
  ...serviceOrder.map((serviceId) => `services/${serviceId}`),
];

await build();

const shell = await readFile(join(output, "index.html"), "utf8");
const entryAssets = [...shell.matchAll(/(?:src|href)="\/assets\/[^"]+\.(?:js|css)"/g)];
if (!entryAssets.some((asset) => asset[0].includes(".js")) || !entryAssets.some((asset) => asset[0].includes(".css"))) {
  throw new Error("The production HTML is missing its JavaScript or CSS entry asset.");
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function metadata(locale, suffix) {
  const copy = translations[locale];
  if (suffix.startsWith("services/") && suffix !== "services") {
    const serviceId = suffix.slice("services/".length);
    const service = copy.services.items[serviceId];
    return { title: service.title, description: service.short };
  }
  if (suffix === "about") return { title: copy.about.title, description: copy.about.intro };
  if (suffix === "services") return { title: copy.services.title, description: copy.services.intro };
  if (suffix === "demonstrations") return { title: copy.studio.title, description: copy.studio.intro };
  if (suffix === "work") return { title: copy.work.title, description: copy.work.intro };
  if (suffix === "contact") return { title: copy.contact.title, description: copy.contact.intro };
  return { title: copy.home.title, description: copy.home.intro };
}

function localisedHtml(locale, suffix, depth) {
  const copy = translations[locale];
  const prefix = depth === 0 ? "./" : "../".repeat(depth);
  const page = metadata(locale, suffix);
  const title = escapeHtml(`${page.title} — Belluser`);
  const description = escapeHtml(page.description);
  const routePath = suffix ? `${suffix}/` : "";
  const alternateLinks = locales.map((code) =>
    `<link rel="alternate" hreflang="${code}" href="${prefix}${code}/${routePath}" />`,
  );
  alternateLinks.push(`<link rel="alternate" hreflang="x-default" href="${prefix}fr/${routePath}" />`);
  const siteUrl = process.env.BELLUSER_SITE_URL?.replace(/\/+$/, "");
  if (siteUrl) {
    alternateLinks.push(`<link rel="canonical" href="${siteUrl}/${locale}/${routePath}" />`);
  }
  return shell
    .replace('<html lang="fr" dir="ltr">', `<html lang="${locale}" dir="${copy.dir}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`)
    .replaceAll('="/assets/', `="${prefix}assets/`)
    .replaceAll('href="/icon.svg"', `href="${prefix}icon.svg"`)
    .replace("</head>", `${alternateLinks.join("\n    ")}\n  </head>`);
}

const sitemapEntries = [];
await writeFile(join(output, "index.html"), localisedHtml("fr", "", 0), "utf8");
for (const locale of locales) {
  for (const suffix of routeSuffixes) {
    const route = [locale, suffix].filter(Boolean).join("/");
    const routeDirectory = join(output, ...route.split("/"));
    await mkdir(routeDirectory, { recursive: true });
    const depth = route.split("/").length;
    await writeFile(join(routeDirectory, "index.html"), localisedHtml(locale, suffix, depth), "utf8");
    sitemapEntries.push(route);
  }
}

const siteUrl = process.env.BELLUSER_SITE_URL?.replace(/\/+$/, "");
if (siteUrl) {
  const urls = sitemapEntries.map((route) => `  <url><loc>${siteUrl}/${route}/</loc></url>`).join("\n");
  await writeFile(
    join(output, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    "utf8",
  );
}

const workerPath = join(output, "sw.js");
try {
  const worker = await readFile(workerPath, "utf8");
  const placeholder = "const PRECACHE_ASSETS = null;";
  if (!worker.includes(placeholder)) {
    throw new Error("Could not locate the service-worker asset list placeholder.");
  }
  const assets = entryAssets.map((asset) => asset[0].replace('src="', "").replace('href="', "").replace('"', "").replace(/^\//, "./"));
  await writeFile(workerPath, worker.replace(placeholder, `const PRECACHE_ASSETS = ${JSON.stringify(assets)};`), "utf8");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
