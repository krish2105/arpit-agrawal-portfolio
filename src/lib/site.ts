/**
 * Production origin, e.g. "https://example.com". Set NEXT_PUBLIC_SITE_URL when the real domain
 * is known. Until then canonical URLs are omitted and sitemap/robots fall back to localhost, so
 * no domain is invented.
 */
export const siteUrl: string | undefined = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
