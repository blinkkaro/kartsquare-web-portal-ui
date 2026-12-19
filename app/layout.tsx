import { ViewTransition } from "react";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Mukta } from "next/font/google";
import { preconnect } from "react-dom";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { isProductionSite } from "@/lib/seo/siteEnv";
import "./globals.css";
import { Providers } from "./providers";

// Plus Jakarta Sans for Latin; Mukta supplies the matching Devanagari so Hindi
// never falls back to a mismatched system font. Weights 400/500/600/700 only, the same set the whole app uses.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});
const mukta = Mukta({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-mukta",
  // Not preloaded: 8 files (~320 KB) that only draw Devanagari (Latin uses Jakarta first). The
  // @font-face rules stay, so the browser fetches them only on pages that show Hindi text.
  preload: false,
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.kartsquare.com";

/** Viewport — must be exported separately from metadata in Next.js 14+ */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  // Lets the bottom nav pad for the device's bottom inset (see --safe-bottom in globals.css)
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "kartsquare",
  appleWebApp: {
    capable: true,
    title: "kartsquare",
    statusBarStyle: "default",
  },
  // ICO: only `app/favicon.ico` (Next injects one <link>). Do not repeat favicon.ico here or in
  // manifest — auditors flag multiple ICO declarations.
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  title: {
    default: "kartsquare – B2B Marketplace | Products & Services from Verified Suppliers",
    template: "%s | kartsquare",
  },
  description:
    "kartsquare is India's B2B marketplace for products and services. Discover electronics, machinery, textiles, chemicals, automotive parts and professional services from verified suppliers. Buy and book online.",
  keywords: [
    "B2B marketplace",
    "kartsquare",
    "products India",
    "services marketplace",
    "verified suppliers",
    "business products",
    "wholesale",
    "industrial supplies",
    "home services",
    "professional services",
  ],
  authors: [{ name: "kartsquare", url: SITE_URL }],
  creator: "kartsquare",
  publisher: "kartsquare",
  robots: {
    index: isProductionSite(),
    follow: isProductionSite(),
    googleBot: {
      index: isProductionSite(),
      follow: isProductionSite(),
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "kartsquare",
    title: "kartsquare – B2B Marketplace | Products & Services from Verified Suppliers",
    description:
      "India's B2B marketplace for products and services. Discover and buy from verified suppliers. Book professional services online.",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "kartsquare – India's B2B Marketplace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@kartsquare",
    creator: "@kartsquare",
    title: "kartsquare – B2B Marketplace",
    description: "Products & services from verified suppliers. Buy and book online.",
    images: [`${SITE_URL}/og-image.png`],
  },
  alternates: {
    canonical: SITE_URL,
    // Establish hreflang for India locale — signals to Google this is English content for IN.
    languages: {
      "en-IN": SITE_URL,
    },
  },
  category: "marketplace",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "kartsquare",
  url: SITE_URL,
  // /icon.png (192×192) is the verified PWA icon present in /public
  logo: `${SITE_URL}/icon.png`,
  description: "B2B marketplace for products and services from verified suppliers.",
  // sameAs: Add social profiles to boost entity recognition in Google's Knowledge Graph.
  // Add or remove handles as your actual social presence dictates.
  sameAs: [
    "https://twitter.com/kartsquare",
    "https://www.linkedin.com/company/kartsquare",
    "https://www.instagram.com/kartsquare",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "kartsquare",
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

/** The API's origin, for a preconnect hint (the browser opens the connection before the first call). */
const API_ORIGIN = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_API_URL ?? "").origin;
  } catch {
    return null;
  }
})();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Connect early to the two origins the first screen needs: the API (data, fetched with CORS) and
  // Cloudinary (category photos). PageSpeed: ~80 ms off LCP for the API alone.
  if (API_ORIGIN) preconnect(API_ORIGIN, { crossOrigin: "anonymous" });
  preconnect("https://res.cloudinary.com");
  return (
    <html lang="en" className={`${jakarta.variable} ${mukta.variable}`} suppressHydrationWarning>
      <body
        style={{
          fontFamily:
            "var(--font-jakarta), var(--font-mukta), system-ui, -apple-system, sans-serif",
        }}
        suppressHydrationWarning
      >
        {/* Flags the Kartsquare mobile app before first paint so [data-native-hide]
            elements (footer, bottom nav) never flash. Only builds that have a native tab bar
            announce themselves: they set window.__KARTSQUARE_NATIVE_TABS__ (or add "KartsquareApp"
            to the user agent). Do NOT key this on window.ReactNativeWebView or
            window.__KARTSQUARE_WEBVIEW__: app builds with no native tab bar (Play Store v2.0.3 and
            older) set those too, and the page would then hide its own nav and leave the user with none. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(window.__KARTSQUARE_NATIVE_TABS__||/KartsquareApp/i.test(navigator.userAgent)){document.documentElement.setAttribute("data-native","1");}}catch(e){}})();`,
          }}
        />
        {/* iPhone/iPad only: iOS zooms the page in when a text box under 16px is tapped. Capping
            the viewport scale at 1 stops that automatic zoom; iOS still lets people pinch to zoom.
            Android and desktop keep the viewport exactly as exported above. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var ua=navigator.userAgent;if(!(/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)))return;var m=document.querySelector('meta[name="viewport"]');if(m){m.setAttribute("content",m.getAttribute("content").replace(/,\\s*maximum-scale=[\\d.]+/,"")+", maximum-scale=1");}}catch(e){}})();`,
          }}
        />
        {/* Android app WebViews (the Play Store build) can draw the page behind the system
            navigation bar while reporting env(safe-area-inset-bottom) as 0, which hides the bottom
            tab dock under the back/home buttons. When the WebView fills the whole screen
            (no room left for the bars), flag it so globals.css reserves space for the nav bar. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var ua=navigator.userAgent;if(!/Android/i.test(ua)||!(/; wv\\)/.test(ua)||/Version\\/[\\d.]+ (Mobile )?Chrome\\//.test(ua)||window.ReactNativeWebView))return;var d=document.documentElement;function check(){var h=window.innerHeight;if(h>0&&screen.height-h<32){d.setAttribute("data-wv-inset","1");}}check();window.addEventListener("load",check);window.addEventListener("orientationchange",function(){setTimeout(check,300);});}catch(e){}})();`,
          }}
        />
        {/* Plain script avoids Turbopack chunk split issues from next/script in RootLayout */}
        {/* ContentSquare (~165 KB, ~400 ms of main thread on a phone) starts on the visitor's first
            interaction, or 8 s after load, so it never competes with loading or the first tap. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var done=false,ev=["pointerdown","keydown","scroll","touchstart"];function go(){if(done)return;done=true;ev.forEach(function(e){removeEventListener(e,go,true)});var s=document.createElement("script");s.async=true;s.src="https://t.contentsquare.net/uxa/c3689fc1ad6ad.js";document.head.appendChild(s);}ev.forEach(function(e){addEventListener(e,go,{capture:true,passive:true,once:true})});addEventListener("load",function(){setTimeout(go,8000)});})();`,
          }}
        />
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        {/* No global BreadcrumbList here — pages that have a real trail (blogs,
            store, services, business listings) emit their own via
            lib/seo/breadcrumbs.ts. A single sitewide "Home"-only entry would
            duplicate/conflict with those page-specific breadcrumbs. */}
        <Providers>
          {/* In-app taps between screens cross-fade like a native app (View Transitions; the
              experimental.viewTransition flag in next.config.ts). The first load never animates,
              so nothing above the fold waits on it. Timing and reduced motion: app/globals.css. */}
          <ViewTransition>{children}</ViewTransition>
        </Providers>
        <SpeedInsights />
      </body>
    </html>
  );
}
