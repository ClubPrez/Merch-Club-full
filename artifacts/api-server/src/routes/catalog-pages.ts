import { Router } from "express";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { load } from "cheerio";
import { readReviewStates } from "../lib/catalog-review";
import { logger } from "../lib/logger";

const router = Router();
const publicDir = path.join(process.cwd(), "artifacts/merch-club/dist/public");
type RouteMeta = {
  path: string;
  title: string;
  description: string;
  image?: string;
  productId?: string;
};
type Renderer = {
  render: (
    url: string,
    hiddenIds?: string[],
  ) => { html: string; jsonLd: object[] };
  catalogRouteMeta: RouteMeta[];
  catalogVisiblePaths: (hiddenIds: string[]) => string[];
};
let renderer: Promise<Renderer> | undefined;
let template: Promise<string> | undefined;

function getRenderer() {
  renderer ??= import(
    pathToFileURL(
      path.join(
        process.cwd(),
        "artifacts/merch-club/dist/server/entry-server.js",
      ),
    ).href
  );
  return renderer!;
}

router.get("/catalog/visibility", async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const states = await readReviewStates();
    res.json({
      hiddenIds: Object.keys(states).filter((id) => states[id] === "hidden"),
    });
  } catch {
    res
      .status(503)
      .json({ error: "The current collection could not be loaded." });
  }
});

router.get("/catalog/page", async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const states = await readReviewStates();
    const hiddenIds = Object.keys(states).filter(
      (id) => states[id] === "hidden",
    );
    const pathname =
      typeof req.query.catalogPath === "string"
        ? req.query.catalogPath.replace(/\/$/, "")
        : "/products";
    const server = await getRenderer();
    const meta = server.catalogRouteMeta.find(
      (route) => route.path === pathname,
    );
    const hidden = !!meta?.productId && hiddenIds.includes(meta.productId);
    const visible =
      !!meta && server.catalogVisiblePaths(hiddenIds).includes(pathname);
    const renderPath =
      meta && (hidden || visible) ? pathname : "/__not_found__";
    const { html, jsonLd } = server.render(renderPath, hiddenIds);
    if (!html) throw new Error("Catalog rendering failed.");
    template ??= readFile(path.join(publicDir, "index.html"), "utf8");
    const $ = load(await template);
    $("#root").html(
      html.replace(/<link rel="preload" as="image"[^>]*\/>/g, ""),
    );
    $("script[type='application/ld+json']").remove();
    const title = visible
      ? meta!.title + " | Merch Club"
      : "Explore the current collection | Merch Club";
    const description = visible
      ? meta!.description
      : "Discover the current Merch Club collection.";
    $("title").text(title);
    $("meta[name='description']").attr("content", description);
    $("link[rel='canonical']").attr("href", "https://merchclub.com" + pathname);
    $("meta[property='og:url']").attr(
      "content",
      "https://merchclub.com" + pathname,
    );
    $("meta[property='og:title'],meta[name='twitter:title']").attr(
      "content",
      title,
    );
    $("meta[property='og:description'],meta[name='twitter:description']").attr(
      "content",
      description,
    );
    if (meta?.image && visible)
      $("meta[property='og:image'],meta[name='twitter:image']").attr(
        "content",
        meta.image,
      );
    $("head").append(
      `<script id="mc-catalog-visibility" type="application/json">${JSON.stringify(hiddenIds).replace(/</g, "\\u003c")}</script>`,
    );
    if (jsonLd.length)
      $("head").append(
        `<script type="application/ld+json" id="page-jsonld">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
      );
    if (!visible) {
      res.setHeader("X-Robots-Tag", "noindex, follow");
      $("meta[name='robots'],meta[name='googlebot'],meta[name='bingbot']").attr(
        "content",
        "noindex, follow",
      );
      res.status(404);
    }
    res.type("html").send($.html());
  } catch {
    logger.error("Catalog visibility or rendering unavailable");
    res.setHeader("Retry-After", "30");
    res
      .status(503)
      .type("html")
      .send(
        '<!doctype html><html lang="en"><head><meta name="robots" content="noindex"><title>Merch Club catalog</title></head><body><main><h1>The catalog will be right back.</h1><p>Please refresh in a moment, or <a href="/contact">contact Merch Club</a>.</p></main></body></html>',
      );
  }
});

router.get("/catalog/sitemap", async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const states = await readReviewStates();
    const hiddenIds = Object.keys(states).filter(
      (id) => states[id] === "hidden",
    );
    const server = await getRenderer();
    const visible = new Set(server.catalogVisiblePaths(hiddenIds));
    const $ = load(
      await readFile(path.join(publicDir, "sitemap.xml"), "utf8"),
      { xml: true },
    );
    $("url").each((_index, el) => {
      const loc = $(el).find("loc").text().replace("https://merchclub.com", "");
      if (loc.startsWith("/products") && !visible.has(loc)) $(el).remove();
    });
    res.type("application/xml").send($.xml());
  } catch {
    res.status(503).end();
  }
});

export default router;
