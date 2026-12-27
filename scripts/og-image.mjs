/**
 * Regenerate src/app/opengraph-image.png (1200x630) with correct Bangla
 * shaping. The next/og (satori) renderer cannot shape Bangla conjuncts,
 * so the card is screenshot from Chromium using the site's own loaded
 * Noto Serif Bengali. Usage: pnpm build && pnpm start --port 3200 &
 *   node scripts/og-image.mjs [baseUrl]
 */
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";

const stats = JSON.parse(await readFile("data/stats.json", "utf8"));
const base = process.argv[2] ?? "http://localhost:3200";
const proxy = process.env.https_proxy ?? process.env.HTTPS_PROXY;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy, bypass: 'localhost,127.0.0.1' } } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(base + "/");
const head = await page.evaluate(() => document.head.innerHTML);
const htmlClass = await page.evaluate(() => document.documentElement.className);
await page.setContent(
  `<!doctype html><html class="${htmlClass}"><head><base href="${base}/">${head}</head>` +
    `<body style="margin:0">` +
    `<div style="width:1200px;height:630px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:64px 80px;background:#f6efe3;color:#2b1d16;font-family:var(--font-serif-bengali),Georgia,serif;border-top:14px solid #7c2d1e">` +
    `<div style="font-family:var(--font-plex-mono),monospace;font-size:23px;letter-spacing:6px;color:#7c2d1e">PURAKIRTI ATLAS · BANGLADESH</div>` +
    `<div style="font-size:104px;font-weight:700;line-height:1.3;margin-top:8px">পুরাকীর্তি অ্যাটলাস</div>` +
    `<div style="font-size:36px;margin-top:6px;color:#0f4c4c">Every gazetted archaeological site, on one map.</div>` +
    `<div style="margin-top:34px;border-top:3px solid #b49b6d;padding-top:20px;font-family:var(--font-plex-mono),monospace;font-size:24px;letter-spacing:1px;color:#5c4636">${stats.total} GAZETTED SITES · ${stats.mapped} MAPPED FROM PUBLISHED GPS · ${stats.districtsWithSites}/${stats.districtsTotal} DISTRICTS</div>` +
    `</div></body></html>`,
  { waitUntil: "networkidle" },
);
await page.evaluate(async () => {
  await document.fonts.ready;
});
await page.waitForTimeout(400);
await page.screenshot({ path: "src/app/opengraph-image.png" });
await browser.close();
console.log("wrote src/app/opengraph-image.png");
