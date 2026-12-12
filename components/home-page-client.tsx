"use client";

import Image from "next/image";
import BrandMark from "@/components/brand-mark";
import LanguageSwitcher, { useSiteLanguage } from "@/components/language-switcher";
import CartButton from "@/components/cart-button";
import CartDrawer from "@/components/cart-drawer";
import { IconShoppingBag } from "@/components/icons";
import { useCart } from "@/lib/cart-context";
import type { SiteLanguage } from "@/lib/site-language";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type HomePageClientProps = {
  initialLanguage: SiteLanguage;
};

export default function HomePageClient({ initialLanguage }: HomePageClientProps) {
  const router = useRouter();
  const { language, setLanguage } = useSiteLanguage(initialLanguage);
  const { items: cartItems } = useCart();
  const [mounted, setMounted] = useState(false);
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [showTitle, setShowTitle] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const storyFadeRef = useRef<HTMLDivElement>(null);
  const showTitleRef = useRef(false);
  useEffect(() => setMounted(true), []);

  // Cached-hero reveal: a memory-cached hero.jpg can complete during the
  // mount commit — before React's onLoad listener attaches — leaving the
  // image stuck at opacity-0 (black hero) forever. Poll the element
  // directly on the mounted flip and again one tick later; fresh loads
  // keep using the normal onLoad path.
  useEffect(() => {
    if (!mounted) return;
    const check = () => {
      const el = document.querySelector<HTMLImageElement>('img[alt^="Yellowsky German Street"]');
      if (el && el.complete && el.naturalWidth) {
        setHeroLoaded(true);
      }
    };
    check();
    const t = setTimeout(check, 50);
    return () => clearTimeout(t);
  }, [mounted]);

  // Detect mobile on client
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const checkMobile = () => setIsMobile(window.matchMedia('(max-width: 768px)').matches);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Story copy fade-in (the fold-peek fix).
  //
  // The story card sits one hero-height down. Since the hero and its spacer
  // are now sized in `lvh` (not `dvh`), the card starts exactly one *large*
  // viewport down and no longer peeks above the fold on iOS at all — the
  // fade is kept as a guard for the toolbar-visible state, where the visual
  // viewport is shorter than `lvh`. Opacity is driven straight from scroll
  // offset and written to the DOM: no React state (a re-render per frame
  // re-painted the glass panels), no IntersectionObserver (a positive bottom
  // rootMargin fires at load here, because the card already overlaps the
  // fold; a negative one arrives too late — both were tried and rejected).
  //
  // Scope and safety:
  //  - Mobile only. Desktop never peeks (spacer = viewport), so it is left
  //    exactly as it is.
  //  - Opacity only, and only on the text wrapper. That wrapper contains no
  //    backdrop-filter, so Safari composites text instead of re-blurring the
  //    glass on every frame — the transform/filter reveal was what flickered.
  //  - Nothing resizes or moves: one existing div, opacity only.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const el = storyFadeRef.current;
    if (!el) return;

    const mobile = window.matchMedia('(max-width: 767px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let raf = 0;
    const apply = () => {
      raf = 0;
      if (!mobile.matches || reduced.matches) {
        // Desktop and reduced-motion: no animation, content fully visible.
        el.style.opacity = '1';
        return;
      }
      // Fade completes 22% of a viewport into the scroll — the copy is
      // unreadable at rest, is already on its way in when the card reaches
      // the middle of the screen, and is opaque long before it is centred.
      const distance = Math.max(120, window.innerHeight * 0.22);
      const opacity = Math.min(1, Math.max(0, window.scrollY / distance));
      el.style.opacity = String(opacity);
    };
    const queue = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(apply);
    };

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    apply();

    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll tracking for hero fade — written straight to the DOM so
  // scrolling never triggers a React re-render (the old setState-per-scroll
  // re-rendered the glass panels every frame = low-fps, staggering scroll
  // on phones). Scroll events are already coalesced per frame by the
  // browser, and a style write is layout-free.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const update = () => {
      const el = heroTextRef.current;
      if (!el) return;
      const fadeDistance = isMobile ? 160 : 200;
      const opacity = Math.max(0, 1 - window.scrollY / fadeDistance);
      el.style.opacity = String(showTitleRef.current ? opacity : 0);
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isMobile]);

  // Reveal the title once the hero is ready (or after 300ms), then keep it
  // in sync with the scroll-driven opacity above.
  useEffect(() => {
    showTitleRef.current = showTitle;
    const el = heroTextRef.current;
    if (el) {
      const fadeDistance = isMobile ? 160 : 200;
      const opacity = Math.max(0, 1 - window.scrollY / fadeDistance);
      el.style.opacity = String(showTitle ? opacity : 0);
    }
  }, [showTitle, isMobile]);

  // Show title after hero loads or after 300ms
  useEffect(() => {
    if (heroLoaded) {
      setShowTitle(true);
      return;
    }
    const timer = setTimeout(() => setShowTitle(true), 300);
    return () => clearTimeout(timer);
  }, [heroLoaded]);

  const currentYear = new Date().getFullYear();

  const isHungarian = language === "hu";

  const openInstagram = () => {
    const deepLink = 'instagram://user?username=yellowsky.sketches';
    const webLink = 'https://instagram.com/yellowsky.sketches';
    
    // Try Instagram app deep link first, fall back to web
    const start = Date.now();
    window.location.href = deepLink;
    
    setTimeout(() => {
      if (Date.now() - start < 2000) {
        window.open(webLink, '_blank', 'noopener,noreferrer');
      }
    }, 1500);
  };

  const storyParagraphsHu = [
    <>Egy jó kép beszélgetést indít - nem csupán szép. Ezek a rajzok vonalról vonalra készültek, és kiszállításuk előtt meglesheted, hogyan festenek majd faladon.</>,
    "A printek kenderpapírra, fine art minőségben készülnek, A4-es vagy A3-as méretben, világszerte díjmentesen kiszállítva.",
    <>A rajzolás 2020-ban, egy otthoni kihívással kezdődött: elindítottam a{" "}
      <button
        type="button"
        onClick={openInstagram}
        className="font-semibold text-yellow-400 underline decoration-yellow-400/30 underline-offset-2 transition-colors hover:text-yellow-300 cursor-pointer"
      >
        #yellowskychallenge
      </button>
      {" "}kihívást, ami azóta is végigkíséri az utamat.{" "}
      <a
        href="https://andrasdenes.com"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-yellow-400 underline decoration-yellow-400/30 underline-offset-2 transition-colors hover:text-yellow-300"
      >
        Mesterképzésem
      </a>{" "}
      után végre több időm jut az alkotásra — ez az oldal az, ahol a grafikáim a te faladra is eljuthatnak.</>,
  ];

  const storyParagraphsEn = [
    <>A good sketch starts conversations — it doesn&apos;t disappear inside a generic frame. Each of these pieces is drawn line by line, and shown hanging on a wall in a real room before it ever reaches the shop.</>,
    "Every print is made on archival hemp paper, fine art quality — A4 or A3, delivered worldwide with free shipping.",
    <>It all began in 2020 with a challenge at home: I started the{" "}
      <button
        type="button"
        onClick={openInstagram}
        className="font-semibold text-yellow-400 underline decoration-yellow-400/30 underline-offset-2 transition-colors hover:text-yellow-300 cursor-pointer"
      >
        #yellowskychallenge
      </button>
      {" "}myself, and that journey hasn&apos;t stopped since.{" "}
      After my{" "}
      <a
        href="https://andrasdenes.com"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-yellow-400 underline decoration-yellow-400/30 underline-offset-2 transition-colors hover:text-yellow-300"
      >
        master&apos;s degree
      </a>{" "}
      I finally have time to create again — this site is where my sketches reach beyond my close circle.</>,
  ];

  const labels = isHungarian
    ? {
        title: "YellowSky",
        subtitle: "Dénes András",
        subtitleLink: "https://andrasdenes.com",
        storyParagraphs: storyParagraphsHu,
        heroLine: "Építészeti rajzok, falra tervezve.",
        heroSub: "Minden kép előbb egy igazi szobában látszik — így tudod, hogy a tiéden is működik.",
        ctaLabel: "minőségi printek vásárlása",
        ctaTitle: "Galéria megtekintése",
        footerTagline: "YellowSky • Építészeti grafikák",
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
      }
    : {
        title: "YellowSky",
        subtitle: "by András Dénes",
        subtitleLink: "https://andrasdenes.com",
        storyParagraphs: storyParagraphsEn,
        heroLine: "Architectural sketch prints, made to hang.",
        heroSub: "Every piece is shown in a real room first — so you know it works on yours.",
        ctaLabel: "fine art prints available",
        ctaTitle: "Explore the gallery",
        footerTagline: "YellowSky • Architectural graphics",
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
      };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;

    setCheckoutLoading(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems.map(item => ({ priceId: item.priceId, quantity: item.quantity })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        console.error("Checkout failed:", data);
        alert(language === "hu" ? "Hiba történt a fizetésnél. Kérlek próbáld újra." : "Checkout failed. Please try again.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error("Checkout error:", err);
      alert(language === "hu" ? "Hiba történt a fizetésnél. Kérlek próbáld újra." : "Checkout error. Please try again.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <>
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={handleCheckout}
        labels={labels.cart}
        loading={checkoutLoading}
      />

      {/* SVG Filter Definition for Liquid Glass Effect */}
      <svg className="absolute w-0 h-0" aria-hidden="true">
        <defs>
          <filter id="liquid-glass-distortion" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.012"
              numOctaves="3"
              seed="42"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="1.5" result="blurred" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="blurred"
              scale="25"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Fixed background - hero image with title overlay.

          Height is `100lvh`, NOT `100dvh`: iOS Safari updates `dvh` on
          every frame where its toolbars collapse or expand while scrolling.
          The photo is a 4:3 landscape in a portrait box, so `object-fit:
          cover` scales it by the box HEIGHT — a changing `dvh` therefore
          rescales (zooms) the photograph continuously, and re-rasterises a
          4000px image every frame. Measured in Chrome: box 844px → photo
          886px, box 745px → photo 782px, i.e. 1:1. `lvh` is the largest
          viewport and does not change while scrolling, so the photo is
          rasterised once and never resized. It also still covers the notch
          and the home-indicator area (`viewport-fit=cover`). */}
      <div className="fixed inset-x-0 top-0 z-0 bg-neutral-900 hero-layer">
        <div className="hero-bg-wrap relative w-full h-full">
          {mounted && (
            /* The 1.05 crop lives on this wrapper, so the photograph itself
               keeps its native raster and only the layer is transformed. */
            <div className="hero-zoom absolute inset-0">
              <Image
                ref={(img) => {
                  // Cached hero can complete before React attaches onLoad —
                  // reveal immediately instead of sticking at opacity-0
                  // (black hero) forever.
                  if (img && img.complete && img.naturalWidth) {
                    setHeroLoaded(true);
                  }
                }}
                alt="Yellowsky German Street sketch - yellow architectural illustration"
                className={`hero-bg-img transition-opacity duration-1000 ${heroLoaded ? 'opacity-100' : 'opacity-0'}`}
                style={{ objectFit: 'cover', objectPosition: 'center center' }}
                src="/hero.jpg"
                fill
                priority
                sizes="100vw"
                unoptimized
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                onLoad={() => setHeroLoaded(true)}
              />
            </div>
          )}
        </div>
        {/* Subtle gradient overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/40 pointer-events-none" />
        

        
        {/* Hero text - static position relative to image, scales from center */}
        <div
          ref={heroTextRef}
          className="hero-text-pos absolute left-1/2"
          style={{ opacity: 0 }}
        >
          <div 
            className="w-max"
            style={{ transform: 'translateX(-50%) translateY(4px)', transformOrigin: 'center center' }}
          >
            {/* Title */}
            <div className="relative block">
              {/* Yellow offset text behind */}
              <h1
                className="font-display font-bold leading-none tracking-tighter absolute top-0 left-0 text-yellow-400 drop-shadow-lg"
                style={{
                  fontSize: 'clamp(4rem, 8vw, 7rem)',
                  transform: 'translateX(0.5vw) translateY(0.5vw)',
                }}
              >
                {labels.title}
              </h1>
              {/* White text on top */}
              <h1
                className="font-display font-bold leading-none tracking-tighter relative text-white drop-shadow-lg"
                style={{
                  fontSize: 'clamp(4rem, 8vw, 7rem)',
                  transform: 'translateY(0.5vw)',
                }}
              >
                {labels.title}
              </h1>
            </div>
            {/* Subtitle */}
            <div className="mt-[1.5vw] flex items-center gap-[1vw]">
              <div className="h-px w-[4vw] min-w-[2rem] max-w-[4rem] bg-white/60" />
              <a
                href="https://andrasdenes.com"
                className="font-display text-[clamp(1rem,2vw,1.5rem)] font-bold tracking-[0.1em] text-white/90 underline decoration-yellow-400/60 underline-offset-2 transition-colors hover:text-white"
              >
                {labels.subtitle}
              </a>
            </div>
            {/* Conversion tagline */}
            <div className="hero-tagline-block">
              <p className="text-[clamp(0.85rem,1.5vw,1.15rem)] font-medium leading-snug text-white/90">
                {labels.heroLine}
              </p>
              <p className="mt-1 text-[clamp(0.75rem,1.2vw,0.95rem)] leading-snug text-white/75">
                {labels.heroSub}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content layer - scrolls over fixed background */}
      <div className="relative z-10 min-h-screen">
        {/* Header - minimal, glass buttons only */}
        <header className="fixed top-0 left-0 right-0 z-50">
          <div className="flex items-center justify-end px-6 pt-[calc(1.25rem+env(safe-area-inset-top))]">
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

        {/* Hero spacer - leaves room for the background image */}
        <section ref={heroRef} className="hero-spacer" />

        {/* Content section */}
        <div className="relative px-4 pb-24">
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Story Glass Card */}
            <section id="story" style={{ scrollMarginTop: '24px' }}>
              <div className="glass-panel !rounded-2xl">
                {/* Distortion filter layer */}
                <div className="absolute inset-0 rounded-2xl backdrop-filter-[url(#liquid-glass-distortion)]" />
                {/* Glass overlay - darker tone */}
                <div data-glass-scroll className="absolute inset-0 rounded-2xl bg-gradient-to-br from-black/20 via-black/15 to-black/10 backdrop-blur-2xl" />
                {/* Specular highlight */}
                <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                  <div className="absolute inset-0 rounded-2xl border border-white/20" />
                  <div className="absolute inset-0 rounded-2xl shadow-[inset_1px_1px_3px_rgba(255,255,255,0.2),inset_-1px_-1px_1px_rgba(255,255,255,0.08)]" />
                </div>
                {/* Content */}
                <div ref={storyFadeRef} className="story-fade relative p-6 md:p-8 space-y-5">
                  {labels.storyParagraphs.map((paragraph, idx) => (
                    <p
                      key={`story-${idx}`}
                      className="text-base leading-relaxed text-white/85 text-left drop-shadow-sm"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </section>

            {/* CTA Glass Card */}
            <section>
              <Link
                href="/webshop"
                className="block w-full"
              >
                <div className={`glass-panel !rounded-2xl group ${heroLoaded ? 'opacity-100' : 'opacity-0'}`} style={{ transition: 'opacity 600ms ease-out' }}>
                  {/* Distortion filter layer */}
                  <div className="absolute inset-0 rounded-2xl backdrop-filter-[url(#liquid-glass-distortion)]" />
                  {/* Glass overlay - darker tone */}
                  <div data-glass-scroll className="absolute inset-0 rounded-2xl bg-gradient-to-br from-black/25 via-black/18 to-black/12 backdrop-blur-xl" />
                  {/* Specular highlight */}
                  <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 rounded-2xl border border-white/20" />
                    <div className="absolute inset-0 rounded-2xl shadow-[inset_1px_1px_2px_rgba(255,255,255,0.25),inset_-1px_-1px_1px_rgba(255,255,255,0.08)]" />
                  </div>
                  {/* Content */}
                  <div className="relative flex items-center gap-4 p-5 transition-transform duration-500 ease-out group-hover:scale-[1.02]">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-neutral-900 transition-all duration-500 ease-out group-hover:bg-yellow-400 shadow-lg border border-white/20">
                      <IconShoppingBag className="size-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-white drop-shadow-sm">
                        {labels.ctaTitle}
                      </h3>
                      <p className="mt-1 text-xs font-medium tracking-widest text-white/70">
                        {labels.ctaLabel}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            </section>

            {/* Footer Glass Card */}
            <footer>
              <div className={`glass-panel !rounded-2xl ${heroLoaded ? 'opacity-100' : 'opacity-0'}`} style={{ transition: 'opacity 600ms ease-out' }}>
                {/* Distortion filter layer */}
                <div className="absolute inset-0 rounded-2xl backdrop-filter-[url(#liquid-glass-distortion)]" />
                {/* Glass overlay - darker tone */}
                <div data-glass-scroll className="absolute inset-0 rounded-2xl bg-gradient-to-br from-black/18 via-black/12 to-black/8 backdrop-blur-xl" />
                {/* Specular highlight */}
                <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                  <div className="absolute inset-0 rounded-2xl border border-white/15" />
                  <div className="absolute inset-0 rounded-2xl shadow-[inset_1px_1px_2px_rgba(255,255,255,0.2)]" />
                </div>
                {/* Content */}
                <div className="relative py-8 px-6 text-center">
                  {/* Trust signals */}
                  <div className="mb-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-white">
                    <span className="flex items-center gap-1.5">
                      <svg className="size-4 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      {language === "hu" ? "Ingyenes szállítás" : "Free shipping"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <svg className="size-4 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {language === "hu" ? "7-14 nap" : "7-14 days"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <svg className="size-4 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      {language === "hu" ? "Biztonságos fizetés" : "Secure checkout"}
                    </span>
                  </div>
                  <div className="mb-6 flex justify-center">
                    <BrandMark size={28} className="text-white/80" />
                  </div>
                  <p className="mb-1 text-xs font-medium tracking-widest text-white uppercase">
                    © {currentYear} {language === "hu" ? "Dénes András" : "András Dénes"}
                  </p>
                  <p className="mb-3 text-[10px] text-white/50">
                    {labels.footerTagline}
                  </p>
                  <div className="flex justify-center gap-4 text-[10px] text-white/50">
                    <Link href="/privacy" className="hover:text-white transition-colors">
                      {language === "hu" ? "Adatvédelem" : "Privacy"}
                    </Link>
                    <span>•</span>
                    <Link href="/terms" className="hover:text-white transition-colors">
                      {language === "hu" ? "ÁSZF" : "Terms"}
                    </Link>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </div>

      {/* Global styles for glass effect */}
      <style jsx global>{`
        .glass-panel {
          position: relative;
          border-radius: 1.5rem;
          overflow: hidden;
        }
        
        .glass-panel::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1px;
          background: linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.15) 100%);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }

        /* Glass pill for header elements */
        .glass-pill {
          position: relative;
          border-radius: 9999px;
          overflow: hidden;
        }

        /* Glass circle for buttons */
        .glass-circle {
          position: relative;
          border-radius: 9999px;
          overflow: hidden;
          cursor: pointer;
          transition: transform 0.2s ease;
        }

        .glass-circle:hover {
          transform: scale(1.05);
        }

        /* Smooth glass panel transition */
        .glass-panel {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        /* Hero layer + spacer: constant lvh, never dvh.

           iOS Safari updates dvh while its toolbars collapse/expand during a
           scroll. The hero photo is object-fit:cover in a portrait box, so it
           is scaled by the box height — under dvh the photograph was therefore
           re-scaled and re-rasterised on nearly every scroll frame (the
           owner's "auto zoom" at low fps). lvh is the largest viewport and is
           constant while scrolling: the photo is rasterised once, and the
           layer still covers the notch and the home-indicator area.

           The spacer uses the same unit as the layer so the content starts
           exactly where the fixed hero ends in every toolbar state — that is
           what keeps the glass panels over the photo and the bottom edge free
           of any seam. vh first is the pre-2022-browser fallback. */
        .hero-layer {
          height: 100vh;
          height: 100lvh;
        }

        .hero-spacer {
          height: 100vh;
          height: 100lvh;
        }

        /* Hero text block position (was Tailwind top-[62%], now explicit
           CSS so the mobile override below is reliable). */
        .hero-text-pos {
          top: 64%;
        }

        .hero-bg-wrap {
          overflow: hidden;
        }

        /* Story copy fade-in (fold-peek fix). Hidden at rest on phones only:
           the card starts one hero-height down, but while the iOS toolbars
           are visible the visual viewport is shorter than the lvh spacer, so
           the top of the card is still in view — its first lines are hidden
           until the reader scrolls. The scroll handler in home-page-client
           writes opacity straight onto this element.
           Deliberately text-only (no backdrop-filter inside it): fading an
           element that owns backdrop-filter makes Safari re-blur the glass
           on every frame — that was the flicker. Desktop is untouched: the
           card never overlaps the fold there, so it has no rule at all. */
        @media (max-width: 767px) {
          .story-fade {
            opacity: 0;
            will-change: opacity;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .story-fade {
            opacity: 1 !important;
            will-change: auto;
          }
        }

        /* Tall phones: the 1.3 zoom that hid the sideboard band left too
           much empty wall at the top and softened the image (~1.2×
           upscale at DPR3). Instead: a modest 1.1 zoom anchored at the
           BOTTOM — cuts ~9% off the top (wall gone, frame near the top,
           near-native sharpness); the furniture base stays visible as
           the natural bottom of the photo. The real white-stripe guard
           is the dark body background + the lvh hero spacer, which
           remain. Desktop is untouched. */
        /* Mobile crop: the 1.05 scale is applied to the wrapper layer, not to
           the <img>, so the 4000px photograph is rasterised at its own size
           and the compositor scales the finished layer once. The visible
           framing is identical to scaling the <img> directly (same box, same
           origin) — it was NOT tuned here, only moved. */
        @media (max-width: 767px) {
          .hero-zoom {
            transform: scale(1.05);
            transform-origin: center bottom;
          }
          .hero-text-pos {
            top: 59%;
          }
        }
      `}</style>
    </>
  );
}