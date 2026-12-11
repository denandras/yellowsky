import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import ContactPageClient from '@/components/contact-page-client';
import { SITE_LANGUAGE_COOKIE, resolveSiteLanguage } from "@/lib/site-language";
import { SITE_URL } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with András Dénes for inquiries about yellow sketches, fine art prints, or collaborations. Email and Instagram contact available.',
  openGraph: {
    title: 'Contact | Yellowsky',
    description: 'Get in touch for inquiries about prints or collaborations.',
    url: `${SITE_URL}/contact`,
    type: 'website',
    // A page-level openGraph block replaces the layout's, images included —
    // so the site's main image is restated here rather than inherited.
    images: [{ url: '/hero.jpg', width: 1200, height: 630, alt: 'Yellowsky – yellow sketches by András Dénes' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact | Yellowsky',
    description: 'Get in touch for inquiries about prints or collaborations.',
    images: ['/hero.jpg'],
  },
};

export default async function ContactPage() {
  const cookieStore = await cookies();
  const initialLanguage = await resolveSiteLanguage(
    cookieStore.get(SITE_LANGUAGE_COOKIE)?.value,
  );

  return <ContactPageClient initialLanguage={initialLanguage} />;
}