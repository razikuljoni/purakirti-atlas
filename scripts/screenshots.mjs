/**
 * Screenshot audit surfaces at desktop 1440 and mobile 360.
 * Usage: pnpm build && pnpm start --port 3200 &  node scripts/screenshots.mjs [baseUrl]
 * Writes docs/screenshots/*.png. Waits for map tiles so cartography is real.
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3200";
await mkdir("docs/screenshots", { recursive: true });

const shots = [
  ["home", "/"],
  ["home-filtered", "/?division=Khulna&district=Bagerhat"],
  ["site-sixty-dome", "/sites/khulna-bagerhat-01"],
  ["site-unmapped", "/sites/dhaka-dhaka-16"],
  ["registry", "/registry"],
  ["trails", "/trails"],
  ["trail-bagerhat", "/trails/bagerhat-sixty-dome"],
  ["method", "/method"],
];

const proxy = process.env.https_proxy ?? process.env.HTTPS_PROXY;

// Local relay for OpenFreeMap: MapLibre fetches tiles/glyphs from a worker,
// which page.route cannot intercept, and some sandboxes block Chromium's
// direct egress. The style JSON is rewritten to point at this relay, which
// fetches upstream via Node. Screenshot tooling only; the app is unchanged.
import { createServer } from "node:http";
const relay = createServer(async (req, res) => {
  try {
    const upstream = await fetch("https://tiles.openfreemap.org" + req.url);
    const type = upstream.headers.get("content-type") ?? "application/octet-stream";
    let body = Buffer.from(await upstream.arrayBuffer());
    if (type.includes("json")) {
      body = Buffer.from(
        body.toString("utf8").replaceAll("https://tiles.openfreemap.org", "http://localhost:3211"),
      );
    }
    res.writeHead(upstream.status, {
      "content-type": type,
      "access-control-allow-origin": "*",
    });
    res.end(body);
  } catch {
    res.writeHead(502);
    res.end();
  }
});
await new Promise((resolve) => relay.listen(3211, resolve));

const browser = await chromium.launch(proxy ? { proxy: { server: proxy, bypass: 'localhost,127.0.0.1' } } : {});
for (const [name, width, height] of [
  ["desktop", 1440, 1000],
  ["mobile", 360, 740],
]) {
  const context = await browser.newContext({
    viewport: { width, height },
    serviceWorkers: "block",
  });
  const page = await context.newPage();
  // Some sandboxes only allow egress via a proxy Chromium cannot auth to;
  // relay tile/image requests through Node fetch so screenshots show the
  // real basemap. Harmless where direct egress works.
  await page.route(/openfreemap\.org|wikimedia\.org/, async (route) => {
    try {
      const res = await fetch(route.request().url());
      let body = Buffer.from(await res.arrayBuffer());
      if (route.request().url().includes("/styles/")) {
        body = Buffer.from(
          body.toString("utf8").replaceAll("https://tiles.openfreemap.org", "http://localhost:3211"),
        );
      }
      await route.fulfill({
        status: res.status,
        contentType: res.headers.get("content-type") ?? undefined,
        headers: { "access-control-allow-origin": "*" },
        body,
      });
    } catch {
      await route.abort();
    }
  });
  for (const [shot, path] of shots) {
    await page.goto(base + path, { waitUntil: "networkidle", timeout: 60_000 }).catch(() => {});
    await page.waitForTimeout(3500); // map tiles + fonts
    await page.screenshot({ path: `docs/screenshots/${shot}-${name}.png` });
    console.log(`docs/screenshots/${shot}-${name}.png`);
  }
  await context.close();
}
await browser.close();
relay.close();
