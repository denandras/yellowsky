import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArtworkBySlug } from "@/lib/artwork-data";
import { cookies } from "next/headers";
import ArtworkPageClient from "@/components/artwork-page-client";
import { resolveSiteLanguage, SITE_LANGUAGE_COOKIE } from "@/lib/site-language";
import { SITE_URL } from "@/lib/config";

type Props = {
  params: Promise<{ slug: string }>;
};

// ISR: regenerate every 30 minutes (avoid Stripe rate limits)
export const revalidate = 1800;

// Dynamic rendering - don't pre-render all pages (avoids Stripe rate limits during build)
// Pages will be generated on-demand and cached
export const dynamic = "force-dynamic";

// Disable static params generation - ISR will handle this
// export async function generateStaticParams() {
//   const artworks = await getArtworks();
//   return artworks.map((artwork) => ({
//     slug: artwork.slug,
//   }));
// }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const artwork = await getArtworkBySlug(slug);

  if (!artwork) {
    return { title: "Artwork not found" };
  }

  // Social share image is always the artwork's main view (viewUrl), never the
  // JPG preview (heroUrl): the preview is a stand-in for scrolling, not the work.
  const shareImage = artwork.shareUrl ?? artwork.viewUrl;

  return {
    title: artwork.title,
    description: artwork.alt,
    openGraph: {
      title: `${artwork.title} | Yellowsky`,
      description: artwork.alt,
      type: "website",
      url: `${SITE_URL}/artwork/${artwork.slug}`,
      images: [{ url: shareImage, alt: artwork.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${artwork.title} | Yellowsky`,
      description: artwork.alt,
      images: [shareImage],
    },
  };
}

export default async function ArtworkPage({ params }: Props) {
  const { slug } = await params;
  const artwork = await getArtworkBySlug(slug);

  if (!artwork) {
    notFound();
  }

  const cookieStore = await cookies();
  const initialLanguage = await resolveSiteLanguage(
    cookieStore.get(SITE_LANGUAGE_COOKIE)?.value,
  );

  return <ArtworkPageClient artwork={artwork} initialLanguage={initialLanguage} />;
}