import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { CartProvider } from "@/lib/cart-context";
import JsonLd from "@/components/json-ld";
import { SITE_URL, AUTHOR_NAME, AUTHOR_URL } from "@/lib/config";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Yellowsky | Yellow Sketches, Prints & Art Posters by András Dénes",
    template: "%s | Yellowsky",
  },
  description: "Discover and purchase original yellow sketches and fine art prints on hemp paper by András Dénes. A unique art collection that started during lockdown – free shipping in Hungary available.",
  keywords: ["yellow sketches", "fine art prints", "art posters", "architectural posters", "András Dénes", "contemporary art", "Budapest artist", "digital art", "architectural sketches", "abstract art", "yellowsky challenge", "poszterek", "művészeti poszterek"],
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_URL }],
  creator: AUTHOR_NAME,
  publisher: AUTHOR_NAME,
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "Yellowsky | Yellow Sketches, Prints & Art Posters by András Dénes",
    description: "Discover and purchase original yellow sketches and fine art prints on hemp paper. A unique art collection that started during lockdown – free shipping in Hungary.",
    url: SITE_URL,
    siteName: "Yellowsky",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/hero.jpg",
        width: 1200,
        height: 630,
        alt: "Yellowsky – Yellow Sketches by András Dénes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yellowsky | Yellow Sketches & Fine Art Prints",
    description: "Discover and purchase original yellow sketches and fine art prints on hemp paper – free shipping in Hungary.",
    images: ["/hero.jpg"],
  },
  alternates: {
    canonical: SITE_URL,
    languages: {
      "en-US": SITE_URL,
      "hu-HU": SITE_URL,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// viewport-fit=cover: paint into the iPhone notch / home-indicator
// edge spaces and beneath the collapsing address bar, so the fixed
// hero image fills the screen edges instead of leaving a dark strip.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Note: Keywords meta tag is deprecated for Google (ignored since 2009) but still used by Bing, Yandex, and some smaller search engines.
// The keywords are also included in page content and meta descriptions for better SEO across all search engines.

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://s3.tb1.denandras.cloud" />
        <link rel="dns-prefetch" href="https://s3.tb1.denandras.cloud" />
        <link rel="prefetch" href="/" />
        <link rel="prefetch" href="/webshop" />
        <link rel="prefetch" href="/contact" />
        <link rel="prefetch" href="/legal" />
      </head>
      <body className={`${inter.variable} ${outfit.variable} antialiased`}>
        <JsonLd type="website" />
        <JsonLd type="artist" />
        <CartProvider>
          {children}
        </CartProvider>
        <Analytics />
      </body>
    </html>
  );
}