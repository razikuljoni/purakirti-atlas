/**
 * Copy the committed dataset into public/data/ so the service worker can
 * cache it as a standalone JSON file. The canonical copies stay in data/;
 * public/data/ is generated (gitignored).
 */
import { copyFile, mkdir } from "node:fs/promises";

await mkdir("public/data", { recursive: true });
await copyFile("data/sites.json", "public/data/sites.json");
await copyFile("data/stats.json", "public/data/stats.json");
console.log("copied dataset to public/data/");
