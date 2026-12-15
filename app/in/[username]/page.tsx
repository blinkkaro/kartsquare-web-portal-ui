import React from "react";
import { type Metadata } from "next";
import { notFound, permanentRedirect, unstable_rethrow } from "next/navigation";
import ProviderProfilePage from "@/components/pages/providerProfile";
import {
  buildProfileJsonLd,
  buildProfileMetadata,
  fetchCurrentUsernameForOldHandle,
  fetchPublicProfileForSeo,
} from "@/lib/seo/publicProfile";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";
import { serializeJsonLd } from "@/lib/seo/jsonLd";
import { toPublicSnapshot } from "@/lib/seo/publicSnapshot";
import type { ProviderProfileByUsernameResponse } from "@/services/profile/profileInterface";
import MainLayout from "../../mainLayout";

interface ProfilePageProps {
  params: Promise<{
    username: string;
  }>;
}

/**
 * A retired handle redirects permanently to the current one, so indexed /in/{old} URLs keep
 * their ranking; anything else is a real 404.
 */
async function redirectOrNotFound(username: string): Promise<never> {
  const current = await fetchCurrentUsernameForOldHandle(username);
  if (current) permanentRedirect(`/in/${encodeURIComponent(current)}`);
  notFound();
}

export async function generateMetadata(
  { params }: ProfilePageProps,
): Promise<Metadata> {
  const { username } = await params;

  try {
    const payload = await fetchPublicProfileForSeo(username);
    // Decide 404 / 308 here, before anything streams: once the page body has started,
    // a redirect is only sent inside a 200 response.
    if (!payload) return redirectOrNotFound(username);
    return buildProfileMetadata(payload, username);
  } catch (error) {
    unstable_rethrow(error); // notFound() / permanentRedirect() must pass through
    // API threw (e.g. network error, 5xx). This is a temporary failure —
    // do NOT permanently deindex the profile. Keep noindex ONLY for this render;
    // once the API recovers, a fresh crawl will re-index via the sitemap.
    // A permanently-down profile should be handled with 503 at the infra level.
    return {
      title: { absolute: "Profile | kartsquare" },
      description:
        "Discover service providers and suppliers on kartsquare — India's marketplace for products and professional services.",
      robots: { index: false, follow: true },
    };
  }
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  const seoPayload = await fetchPublicProfileForSeo(username);

  // Trigger Next.js 404 page when profile doesn't exist.
  // This ensures Google receives a proper 404 HTTP status and removes the
  // URL from its index naturally — better than serving a noindex page.
  if (!seoPayload) return redirectOrNotFound(username);

  const jsonLd = buildProfileJsonLd(seoPayload, username);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", item: "/" },
    { name: "Profiles", item: "/business-listing" },
    {
      name: username,
      item: `/in/${encodeURIComponent(username)}`,
    },
  ]);

  return (
    <MainLayout>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      ) : null}
      {breadcrumbJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd }}
        />
      ) : null}
      <ProviderProfilePage
        username={username}
        initialProfile={
          seoPayload.data ? (toPublicSnapshot(seoPayload.data) as unknown as ProviderProfileByUsernameResponse) : undefined
        }
      />
    </MainLayout>
  );
}
