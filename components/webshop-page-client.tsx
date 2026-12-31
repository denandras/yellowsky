"use client";

import Image from "next/image";
import { useSiteLanguage } from "@/components/language-switcher";
import CartDrawer from "@/components/cart-drawer";
import ImageGallery from "@/components/image-gallery";
import { IconShoppingBag } from "@/components/icons";
import { useCart } from "@/lib/cart-context";
import type { SiteLanguage } from "@/lib/site-language";
import { useState, useLayoutEffect, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";

type MediaItem = {
  id: string;
  title: string;
  alt: string;
  viewUrl: string;
  viewSrcSet?: string;
  productId?: string;
  productName?: string;
  prices?: Array<{ id: string; nickname?: string; unitAmount?: number; currency: string }>;
  hasProduct: boolean;
};

type WebshopPageClientProps = {
  items: MediaItem[];
  hasConfig: boolean;
  initialLanguage?: SiteLanguage;
};

export default function WebshopPageClient({ items, hasConfig, initialLanguage }: WebshopPageClientProps) {
  const { items: cartItems, addItem, clearCart } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const { language, setLanguage } = useSiteLanguage(initialLanguage);
  const galleryRef = useRef<HTMLDivElement>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showCanceled, setShowCanceled] = useState(false);

  // Handle success/canceled redirect from Stripe
  useEffect(() => {
    const success = searchParams.get('success');
    const canceled = searchParams.get('canceled');
    
    if (success === '1') {
      clearCart();
      setShowSuccess(true);
      // Clean URL
      router.replace('/webshop');
      // Auto-hide after 5 seconds
      setTimeout(() => setShowSuccess(false), 5000);
    } else if (canceled === '1') {
      setShowCanceled(true);
      // Clean URL
      router.replace('/webshop');
      // Auto-hide after 5 seconds
      setTimeout(() => setShowCanceled(false), 5000);
    }
  }, [searchParams, clearCart, router]);

  // Restore scroll position on mount (when navigating back) — layout
  // effect so the page paints directly at the restored scroll instead of
  // flashing the top of the page first.
  useLayoutEffect(() => {
    const scrollY = sessionStorage.getItem('yellowsky-scroll-y');
    if (scrollY) {
      window.scrollTo(0, parseInt(scrollY, 10));
      sessionStorage.removeItem('yellowsky-scroll-y');
    }
  }, []);

  // Save scroll position before navigating to an artwork page
  const handleNavigate = (imageUrl: string, slug: string) => {
    if (galleryRef.current) {
      sessionStorage.setItem('yellowsky-scroll-y', String(window.scrollY));
    }
  };

  // Disable automatic scroll restoration
  useLayoutEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
  }, []);

  const handleAddToCart = async (productId: string, priceId: string, quantity: number = 1) => {
    setLoading((prev) => ({ ...prev, [priceId]: true }));
    try {
      // Find the product and add to cart
      const product = items.find(a => a.prices?.some(p => p.id === priceId));
      const price = product?.prices?.find(p => p.id === priceId);
      if (product && price) {
        addItem({
          id: priceId,
          priceId,
          productId,
          productName: product.productName || product.title,
          productTitle: product.title,
          size: price.nickname || "Standard",
          price: price.unitAmount || 0,
          currency: price.currency || "EUR",
          viewUrl: product.viewUrl,
          quantity,
        });
      }
    } finally {
      setLoading((prev) => ({ ...prev, [priceId]: false }));
    }
  };

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cartItems.map(item => ({ priceId: item.priceId, quantity: item.quantity })) }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } finally {
      setCheckoutLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();

  const labels = language === "hu"
    ? {
        title: "Webshop",
        subtitle: "Műalkotások nyomatai",
        description: hasConfig && items.length > 0
          ? "Vásárolj fine art minőségű nyomatokat — ingyenes szállítással Magyarországon."
          : hasConfig
            ? "Hamarosan műalkotások."
            : "A galéria konfigurációja nem elérhető.",
        selectSize: "Méret",
        buyPrint: "Nyomat",
        loading: "Betöltés...",
        freeShipping: "Ingyenes szállítás",
        addToCart: "Kosárba",
        addedToCart: "Hozzáadva!",
        continue: "Vásárlás folytatása",
        comingSoon: "Hamarosan",
        cart: {
          title: "Kosár",
          empty: "A kosarad üres",
          remove: "Eltávolítás",
          clearCart: "Kosár ürítése",
          checkout: "Pénztár",
          total: "Összesen",
          loading: "Feldolgozás...",
          ariaLabel: "Kosár megnyitása",
        },
        footer: {
          copyright: "Dénes András",
          tagline: "Yellowsky",
          privacy: "Adatvédelem",
          terms: "ÁSZF",
          contact: "Kapcsolat",
        },
      }
    : {
        title: "Webshop",
        subtitle: "Prints of Artworks",
        description: hasConfig && items.length > 0
          ? "Browse and purchase fine art quality prints — free shipping in Hungary."
          : hasConfig
            ? "Artwork coming soon."
            : "Gallery configuration not available.",
        selectSize: "Size",
        buyPrint: "Buy",
        loading: "Loading...",
        freeShipping: "Free shipping",
        addToCart: "Add to Cart",
        addedToCart: "Added!",
        continue: "Continue shopping",
        comingSoon: "Coming soon",
        cart: {
          title: "Cart",
          empty: "Your cart is empty",
          remove: "Remove",
          clearCart: "Clear cart",
          checkout: "Checkout",
          total: "Total",
          loading: "Processing...",
          ariaLabel: "Open cart",
        },
        footer: {
          copyright: "András Dénes",
          tagline: "Yellowsky",
          privacy: "Privacy",
          terms: "Terms",
          contact: "Contact",
        },
      };

  return (
    <>
      {/* Success/Canceled notifications */}
      {showSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[150] animate-[fadeIn_0.3s_ease-out]">
          <div className="bg-green-500/90 backdrop-blur-md text-white px-6 py-3 rounded-xl shadow-lg font-display font-medium">
            {language === "hu" ? "Sikeres rendelés! Köszönjük a vásárlást." : "Order successful! Thank you for your purchase."}
          </div>
        </div>
      )}
      {showCanceled && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[150] animate-[fadeIn_0.3s_ease-out]">
          <div className="bg-neutral-800/90 backdrop-blur-md text-white px-6 py-3 rounded-xl shadow-lg font-display font-medium">
            {language === "hu" ? "A fizetés megszakítva. A kosár megmaradt." : "Payment canceled. Your cart has been saved."}
          </div>
        </div>
      )}

      {/* Blur overlay for transition removed: the 150ms fade-to-black on the
          outgoing page plus a client-only entrance cover on the artwork page
          created a visible flash frame during the RSC fetch gap. The webshop
          now stays visible until the new route paints, and the artwork hero
          fades in on its own dark background. */}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={handleCheckout}
        labels={{
          ...labels.cart,
          shippingNote:
            language === "hu"
              ? "A szállítás jelenleg csak Magyarország területére érhető el."
              : "Shipping is currently available only within Hungary.",
        }}
        loading={checkoutLoading}
      />

      {/* Fixed background - hero image */}
      <div className="fixed inset-0 z-0 bg-neutral-900">
        <div className="absolute inset-0">
          <Image
            alt="Yellowsky German Street sketch - yellow architectural illustration"
            className="transition-opacity duration-1000 opacity-100"
            style={{ objectFit: 'cover', objectPosition: 'center center' }}
            src="/hero.jpg"
            fill
            priority
            sizes="100vw"
            unoptimized
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>
        {/* Subtle gradient overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/40" />
      </div>

      {/* Main content */}
      <div className="relative z-10 min-h-screen">
        {/* Header - glass buttons like main page */}
        <header className="fixed top-0 left-0 right-0 z-50">
          <div className="flex items-center justify-between px-6 pt-[calc(1.25rem+env(safe-area-inset-top))]">
            {/* Yellowsky title */}
            <Link href="/" className="relative px-4 py-2">
              <div className="absolute inset-0 rounded-full bg-black/25 backdrop-blur-xl" />
              <div className="absolute inset-0 rounded-full border border-white/25 shadow-[inset_0_1px_2px_rgba(255,255,255,0.3)]" />
              <span className="relative font-display font-bold text-lg text-white/90 hover:text-white transition-colors">Yellowsky</span>
            </Link>
            <div className="flex items-center gap-3">
              {/* Language switcher - glass circle */}
              <button
                onClick={() => {
                  const newLang = language === 'en' ? 'hu' : 'en';
                  setLanguage(newLang);
                }}
                className="glass-circle relative size-10"
                aria-label={language === 'en' ? 'Switch to Hungarian' : 'Switch to English'}
              >
                <div className="absolute inset-0 rounded-full bg-black/25 backdrop-blur-xl" />
                <div className="absolute inset-0 rounded-full border border-white/25 shadow-[inset_0_1px_2px_rgba(255,255,255,0.3)]" />
                <div className="relative flex items-center justify-center h-full">
                  <span className="text-xs font-bold tracking-widest text-white">{language === 'en' ? 'HU' : 'EN'}</span>
                </div>
              </button>
              {/* Cart button - glass circle */}
              <button
                onClick={() => setCartOpen(true)}
                className="glass-circle relative size-10"
                aria-label={labels.cart.ariaLabel}
              >
                <div className="absolute inset-0 rounded-full bg-black/25 backdrop-blur-xl" />
                <div className="absolute inset-0 rounded-full border border-white/25 shadow-[inset_0_1px_2px_rgba(255,255,255,0.3)]" />
                <div className="relative flex items-center justify-center h-full pt-1">
                  <IconShoppingBag className="size-5 text-yellow-400" />
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Gallery section - full width on desktop */}
        {hasConfig && items.length > 0 && (
          <section className="relative px-4 pb-24 pt-20 md:px-8 lg:px-12 md:pt-24">
            {/* Glass panel wrapper */}
            <div className="relative mx-auto max-w-5xl rounded-2xl overflow-hidden">
              {/* Glass overlay */}
              <div data-glass-scroll className="absolute inset-0 rounded-2xl bg-gradient-to-br from-black/30 via-black/22 to-black/15 backdrop-blur-xl" />
              {/* Specular highlight */}
              <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                <div className="absolute inset-0 rounded-2xl border border-white/20" />
                <div className="absolute inset-0 rounded-2xl shadow-[inset_1px_1px_2px_rgba(255,255,255,0.2),inset_-1px_-1px_1px_rgba(255,255,255,0.08)]" />
              </div>

              {/* Content */}
              <div className="relative p-4 md:p-6 lg:p-8">
                {/* Header */}
                <div className="mb-6">
                  <h2 className="font-display text-2xl font-bold text-white mb-2">
                    {labels.subtitle}
                  </h2>
                  <p className="text-white/70 text-sm">
                    {labels.description}
                  </p>
                </div>

                <div ref={galleryRef}>
                  <ImageGallery
                    items={items}
                    labels={{
                      buyPrint: labels.buyPrint,
                      loading: labels.loading,
                      freeShipping: labels.freeShipping,
                      addToCart: labels.addToCart,
                      addedToCart: labels.addedToCart,
                      comingSoon: labels.comingSoon,
                      selectSize: labels.selectSize,
                    }}
                    onAddToCart={(item: MediaItem, priceId: string) => handleAddToCart(item.productId || '', priceId)}
                    cartLoading={loading}
                    onNavigate={handleNavigate}
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {!hasConfig && (
          <section className="relative px-4 pb-24 pt-20 md:px-8 lg:px-12">
            <div className="relative mx-auto max-w-5xl rounded-2xl overflow-hidden">
              <div data-glass-scroll className="absolute inset-0 rounded-2xl bg-gradient-to-br from-black/30 via-black/22 to-black/15 backdrop-blur-xl" />
              <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                <div className="absolute inset-0 rounded-2xl border border-white/20" />
                <div className="absolute inset-0 rounded-2xl shadow-[inset_1px_1px_2px_rgba(255,255,255,0.2),inset_-1px_-1px_1px_rgba(255,255,255,0.08)]" />
              </div>
              <div className="relative p-6 md:p-8">
                <p className="text-white/70 text-center">{labels.description}</p>
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="relative px-4 pb-8 pt-4 md:px-8 lg:px-12">
          {/* Glass panel wrapper */}
          <div className="relative mx-auto max-w-5xl rounded-2xl overflow-hidden">
            {/* Glass overlay */}
            <div data-glass-scroll className="absolute inset-0 rounded-2xl bg-gradient-to-br from-black/30 via-black/22 to-black/15 backdrop-blur-xl" />
            {/* Specular highlight */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
              <div className="absolute inset-0 rounded-2xl border border-white/20" />
              <div className="absolute inset-0 rounded-2xl shadow-[inset_1px_1px_2px_rgba(255,255,255,0.2),inset_-1px_-1px_1px_rgba(255,255,255,0.08)]" />
            </div>

            {/* Content */}
            <div className="relative p-6 md:p-8 text-center">
              <p className="mb-1 text-xs font-medium tracking-widest text-white uppercase">
                © {currentYear} {labels.footer.copyright}
              </p>
              <p className="mb-3 text-[10px] text-white/50">
                {labels.footer.tagline}
              </p>
              <div className="flex justify-center gap-4 text-[10px] text-white/50">
                <Link href="/privacy" className="hover:text-white transition-colors">
                  {labels.footer.privacy}
                </Link>
                <span>•</span>
                <Link href="/terms" className="hover:text-white transition-colors">
                  {labels.footer.terms}
                </Link>
                <span>•</span>
                <a href="mailto:contact@andrasdenes.com" className="hover:text-white transition-colors">
                  {labels.footer.contact}
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}