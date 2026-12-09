import MainLayout from "@/app/mainLayout";
import PricingView from "@/components/pages/pricing";
import { PRICING_UPDATED_ISO } from "@/components/pages/pricing/content";
import { seoPublic, SITE_URL } from "@/lib/seo/buildMetadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumbs";

export const metadata = seoPublic({
  title: "Business Listing Price in Jaipur: 1 Month Free, then ₹6,000 | Kartsquare",
  description:
    "List your service business on Kartsquare. First month free, then ₹6,000 for 3 months. Platform listing fee is ₹1,000. See plans, what is included and answers to common questions.",
  path: "/pricing",
  keywords: [
    "business listing price Jaipur",
    "list business online Jaipur",
    "kartsquare pricing",
    "free business listing Jaipur",
    "service provider listing plans India",
  ],
});

const pricingJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Kartsquare business listing",
  serviceType: "Online business listing for local service providers",
  provider: { "@type": "Organization", name: "Kartsquare", url: SITE_URL },
  areaServed: { "@type": "City", name: "Jaipur" },
  url: `${SITE_URL}/pricing`,
  dateModified: PRICING_UPDATED_ISO,
  offers: [
    {
      "@type": "Offer",
      name: "Free month",
      price: "0",
      priceCurrency: "INR",
      url: `${SITE_URL}/pricing`,
    },
    {
      "@type": "Offer",
      name: "Growth, 3 months",
      price: "6000",
      priceCurrency: "INR",
      url: `${SITE_URL}/pricing`,
    },
    {
      "@type": "Offer",
      name: "Platform listing fee",
      price: "1000",
      priceCurrency: "INR",
      url: `${SITE_URL}/pricing`,
    },
  ],
};

export default function PricingPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", item: "/" },
    { name: "Pricing", item: "/pricing" },
  ]);

  return (
    <MainLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingJsonLd) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd }} />
      <PricingView />
    </MainLayout>
  );
}
