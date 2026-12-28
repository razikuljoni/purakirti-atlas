/**
 * Canonical origin for metadata/sitemap/OG. Prefer NEXT_PUBLIC_SITE_URL; on
 * Vercel fall back to the platform-provided production or deployment URL.
 */
function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "https://purakirti-atlas.example.com";
}

export const siteUrl = resolveSiteUrl().replace(/\/$/, "");
