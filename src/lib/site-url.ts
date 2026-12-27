/**
 * Canonical origin for metadata/sitemap/OG. Set NEXT_PUBLIC_SITE_URL to the
 * real origin before any deploy build; the fallback is a placeholder that
 * must never be treated as the live domain.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://purakirti-atlas.example.com"
).replace(/\/$/, "");
