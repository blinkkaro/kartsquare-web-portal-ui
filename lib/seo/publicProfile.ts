import type { Metadata } from "next";
import { SITE_URL } from "./buildMetadata";
import { fetchPublicJson, getApiBaseUrl } from "./upstream";
import { profileArea, type FactsInput } from "@/lib/profileFacts";

export { getApiBaseUrl };

export type PublicProfileVariant = "provider" | "supplier";

export interface PublicProfileSeoPayload {
  profile: Record<string, unknown>;
  variant: PublicProfileVariant;
  /** The whole `data` object (profile with its services, posts or products), for server rendering. */
  data?: Record<string, unknown>;
}

interface ProfileResponse {
  data?: { profile?: Record<string, unknown> };
}

/**
 * Server-only public profile fetch for SEO (metadata + JSON-LD).
 *
 * Returns the profile, or `null` only when the API answered "not found" for both
 * the provider and the supplier lookup. A network error, timeout or 5xx throws
 * UpstreamError: an outage must never be rendered (or cached) as a 404.
 * Next.js deduplicates identical fetch calls in the same render.
 */
const PROFILE_CACHE_VERSION = 2;

export async function fetchPublicProfileForSeo(
  username: string,
): Promise<PublicProfileSeoPayload | null> {
  const base = getApiBaseUrl();
  const enc = encodeURIComponent(username);
  // `v` is a cache key only (ignored by the API). Bump it to drop cached profile responses that a
  // 404 can never replace: Next keeps serving a stale 200 for a handle that no longer exists.
  const v = `?v=${PROFILE_CACHE_VERSION}`;

  const provider = await fetchPublicJson<ProfileResponse>(`${base}/profile/provider/${enc}${v}`);
  if (provider.status === "ok" && provider.body?.data?.profile) {
    return { profile: provider.body.data.profile, variant: "provider", data: provider.body.data };
  }

  const supplier = await fetchPublicJson<ProfileResponse>(`${base}/profile/supplier/${enc}${v}`);
  if (supplier.status === "ok" && supplier.body?.data?.profile) {
    return { profile: supplier.body.data.profile, variant: "supplier", data: supplier.body.data };
  }

  return null;
}

/**
 * A retired handle (a vendor whose generated username was cleaned up) -> its current
 * handle, or null when the handle was never retired. Lets /in/{old} answer with a
 * permanent redirect instead of a 404. Throws UpstreamError on outage, like the above.
 */
export async function fetchCurrentUsernameForOldHandle(username: string): Promise<string | null> {
  const r = await fetchPublicJson<{ data?: { username?: string } }>(
    `${getApiBaseUrl()}/seo/username/${encodeURIComponent(username)}`,
  );
  const next = r.status === "ok" ? r.body?.data?.username : undefined;
  return typeof next === "string" && next && next !== username ? next : null;
}

function str(v: unknown): string | undefined {
  if (v == null) return undefined;
  return typeof v === "string" && v.trim() ? v : undefined;
}

function absolutizeMediaUrl(url: string): string {
  const base = String(SITE_URL).replace(/\/$/, "");
  if (/^https?:\/\//i.test(url)) return url;
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${base}${path}`;
}

function displayName(profile: Record<string, unknown>, variant: PublicProfileVariant): string {
  if (variant === "supplier") {
    const store = str(profile.store_name);
    if (store) return store;
  } else {
    const biz = str(profile.business_name);
    if (biz) return biz;
  }
  const first = str(profile.first_name) || "";
  const last = str(profile.last_name) || "";
  const combined = `${first} ${last}`.trim();
  return combined || str(profile.username) || "Profile";
}

function descriptionFromProfile(profile: Record<string, unknown>, display: string): string {
  return (
    str(profile.seo_description) ||
    str(profile.meta_description) ||
    str(profile.description) ||
    str(profile.bio) ||
    `View ${display} on kartsquare — book services, see work, and connect with a business profile.`
  );
}

interface PublicService {
  name: string;
  description?: string;
  url?: string;
  /** Only a real, published price: never 0 or "no price". */
  price?: number;
  currency: string;
}

/** Services of a provider profile, in the shape the structured data and the page text need. */
export function publicServices(data?: Record<string, unknown>): PublicService[] {
  const list =
    data && Array.isArray(data.services) ? (data.services as Array<Record<string, unknown>>) : [];
  const site = String(SITE_URL).replace(/\/$/, "");
  const out: PublicService[] = [];
  for (const svc of list) {
    if (svc.is_deleted === true || svc.is_approved === false) continue;
    const name = str(svc.service_name) || str(svc.business_name);
    if (!name) continue;
    const slug = str(svc.slug);
    const canonical = str(svc.canonical_path);
    const price =
      typeof svc.price === "number" && svc.price > 0 && svc.pricing_type !== "noPrice"
        ? svc.price
        : undefined;
    out.push({
      name,
      description: str(svc.service_desc)?.slice(0, 300),
      url: canonical
        ? `${site}${canonical}`
        : slug
          ? `${site}/services/${encodeURIComponent(slug)}`
          : undefined,
      price,
      currency: str(svc.currency) || "INR",
    });
  }
  return out;
}

/** The fields the on-page answer block and FAQ are built from, taken from the same payload as the metadata. */
export function profileFactsInput(payload: PublicProfileSeoPayload): FactsInput {
  const { profile, variant, data } = payload;
  const list =
    data && Array.isArray(data.services) ? (data.services as Array<Record<string, unknown>>) : [];
  const addr = profile.default_address as Record<string, unknown> | undefined;
  const person = `${str(profile.first_name) || ""} ${str(profile.last_name) || ""}`.trim();
  const name = displayName(profile, variant);
  const cat = (v: unknown) => (Array.isArray(v) ? str(v[0]) : str(v));
  return {
    name,
    ownerName: variant === "provider" && person ? person : undefined,
    city: addr ? str(addr.city_town) : undefined,
    state: addr ? str(addr.state) : undefined,
    bio: str(profile.bio),
    isSupplier: variant === "supplier",
    services: list
      .filter((s) => s.is_deleted !== true)
      .map((s) => ({
        name: str(s.service_name) || str(s.business_name) || "",
        category: cat(s.category_name),
        hasPrice: typeof s.price === "number" && s.price > 0 && s.pricing_type !== "noPrice",
      }))
      .filter((s) => s.name),
  };
}

/** Area line for the page, kept next to the other profile helpers. */
export function profileAreaText(payload: PublicProfileSeoPayload): string | undefined {
  return profileArea(profileFactsInput(payload));
}

function buildGeoJsonLd(
  profile: Record<string, unknown>,
  variant: PublicProfileVariant,
  canonicalUrl: string,
  display: string,
  description: string,
  data?: Record<string, unknown>,
): Record<string, unknown> {
  const addr = profile.default_address as Record<string, unknown> | undefined;
  const image =
    str(profile.og_image) ||
    str(profile.profile_pic) ||
    str(profile.logo_url) ||
    str(profile.banner_image);

  const postal: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": variant === "supplier" ? "Store" : "ProfessionalService",
    "@id": `${canonicalUrl}#profile`,
    name: display,
    description: description.slice(0, 2000),
    url: canonicalUrl,
  };

  if (image) postal.image = image;

  if (addr && typeof addr === "object") {
    // The API names these city_town / state / country. Street and postcode are left out on purpose:
    // the default address can be a home address, and only the area is put in server HTML.
    const city = str(addr.city_town) || str(addr.city);
    const state = str(addr.state);
    const country = str(addr.country);
    if (city || state || country) {
      postal.address = {
        "@type": "PostalAddress",
        ...(city ? { addressLocality: city } : {}),
        ...(state ? { addressRegion: state } : {}),
        ...(country ? { addressCountry: country } : {}),
      };
    }
    const lat = addr.latitude;
    const lng = addr.longitude;
    if (typeof lat === "number" && typeof lng === "number") {
      postal.geo = {
        "@type": "GeoCoordinates",
        latitude: lat,
        longitude: lng,
      };
    }
  }

  const services = publicServices(data);
  if (services.length) {
    const city =
      addr && typeof addr === "object"
        ? str((addr as Record<string, unknown>).city_town)
        : undefined;
    if (city) postal.areaServed = { "@type": "City", name: city };
    postal.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: variant === "supplier" ? "Products" : "Services",
      itemListElement: services.map((svc) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": variant === "supplier" ? "Product" : "Service",
          name: svc.name,
          ...(svc.description ? { description: svc.description } : {}),
          ...(svc.url ? { url: svc.url } : {}),
        },
        ...(svc.price !== undefined
          ? { price: String(svc.price), priceCurrency: svc.currency }
          : {}),
      })),
    };
  }

  const uname = str(profile.username);
  const personName = `${str(profile.first_name) || ""} ${str(profile.last_name) || ""}`.trim();
  if (personName && uname) {
    postal.provider = {
      "@type": "Person",
      name: personName,
      url: `${String(SITE_URL).replace(/\/$/, "")}/in/${encodeURIComponent(uname)}`,
    };
  }

  return postal;
}

export function buildProfileJsonLd(
  payload: PublicProfileSeoPayload,
  username: string,
): Record<string, unknown> | null {
  const { profile, variant } = payload;
  const canonicalUrl = `${String(SITE_URL).replace(/\/$/, "")}/in/${encodeURIComponent(username)}`;
  const display = displayName(profile, variant);
  const description = descriptionFromProfile(profile, display);

  // The stored `structured_data` is AI-generated and has carried guessed URLs, so it
  // is never used: the node is built from real fields and the canonical URL only.
  return buildGeoJsonLd(profile, variant, canonicalUrl, display, description, payload.data);
}

export function buildProfileMetadata(payload: PublicProfileSeoPayload, username: string): Metadata {
  const { profile, variant } = payload;
  const display = displayName(profile, variant);
  const title = str(profile.seo_title) || str(profile.meta_title) || `${display} | kartsquare`;
  const description = descriptionFromProfile(profile, display);
  const keywordsRaw = str(profile.meta_keywords);
  const canonicalPath = `/in/${encodeURIComponent(username)}`;

  const ogTitle = str(profile.og_title) || title;
  const ogDesc = str(profile.og_description) || description;

  const profilePicRaw = str(profile.og_image) || str(profile.profile_pic) || str(profile.logo_url);
  const profilePic = profilePicRaw
    ? absolutizeMediaUrl(profilePicRaw)
    : `${SITE_URL}/og?title=${encodeURIComponent(ogTitle)}&desc=${encodeURIComponent(ogDesc.slice(0, 120))}`;

  return {
    title: { absolute: title },
    description,
    ...(keywordsRaw
      ? {
          keywords: keywordsRaw
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean),
        }
      : {}),
    alternates: {
      canonical: `${String(SITE_URL).replace(/\/$/, "")}${canonicalPath}`,
    },
    openGraph: {
      type: "profile",
      url: `${String(SITE_URL).replace(/\/$/, "")}${canonicalPath}`,
      siteName: "kartsquare",
      title: ogTitle,
      description: ogDesc,
      images: [{ url: profilePic, width: 1200, height: 630, alt: ogTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDesc,
      images: [profilePic],
    },
    robots: { index: true, follow: true },
  };
}
