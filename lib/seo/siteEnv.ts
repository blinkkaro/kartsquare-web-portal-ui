/**
 * Only the real site may be indexed. Any other host (dev.kartsquare.com, a Vercel preview, localhost)
 * serves noindex headers/meta and a Disallow-all robots.txt so a test copy never competes with production.
 * With NEXT_PUBLIC_SITE_URL unset the default is the production origin, so production is safe by default.
 */
const PRODUCTION_HOSTS = new Set(["kartsquare.com", "www.kartsquare.com"]);

export function isProductionSite(siteUrl: string | undefined = process.env.NEXT_PUBLIC_SITE_URL): boolean {
  if (!siteUrl) return true;
  try {
    return PRODUCTION_HOSTS.has(new URL(siteUrl).hostname);
  } catch {
    return false;
  }
}
