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

  // Hungarian one-letter words and the common short conjunctions must not
  // end a line (hu-copy: `a`, `az`, `és`, `de`, `s`, `is`, `nem`, `hogy`,
  // `ha`). Their space becomes a no-break space in the string itself, so no
  // JSX-level escaping is needed and the rule survives a copy edit.
  const nbsp = (text: string) =>
    text.replace(/\b(az|a|és|de|s|is|nem|hogy|ha|mert)\s/gi, (m) => m.slice(0, -1) + "\u00A0");

  const storyParagraphsHu: React.ReactNode[] = [
    nbsp(
      "Utcákat, kapukat és párkányokat rajzolok — olyan helyeket, amelyek mellett naponta elsétálunk, pedig érdemes lett volna megállni. Minden kép kézzel készül, egyik vonal a másik után."
    ),
    nbsp(
      "Mielőtt egy rajz a webshopba kerül, a nyomat egy valódi szoba falán áll — hogy lásd, hogyan viselkedik a faladon."
    ),
    <>
      {nbsp("A nyomatok archív minőségű kenderpapírra készülnek, ")}
      <span className="nw">A4-es</span>
      {nbsp(" és ")}
      <span className="nw">A3-as</span>
      {nbsp(" méretben. A szállítás világszerte díjmentes.")}
    </>,
    <>
      {nbsp("2020 óta minden nap rajzolok. Ebből nőtt ki ")}
      <button type="button" onClick={openInstagram} className="story-link story-link-button">
        #yellowskychallenge
      </button>
      {nbsp(" — a gyakorlat, amiből ma is minden rajz elindul.")}
    </>,
  ];

  const storyParagraphsEn: React.ReactNode[] = [
    nbsp(
      "I draw streets, gateways and cornices — places we walk past every day and should have stopped for. Each piece is drawn by hand, one line after the next."
    ),
    nbsp(
      "Before a print goes on sale, the drawing hangs in a real room first — so you can see how it behaves on your wall."
    ),
    nbsp(
      "The prints are made on archival hemp paper, in A4 and A3, and shipped worldwide free of charge."
    ),
    <>
      {nbsp("I have drawn every day since 2020. That is where ")}
      <button type="button" onClick={openInstagram} className="story-link story-link-button">
        #yellowskychallenge
      </button>
      {nbsp(" came from — and it is still the practice every drawing starts from.")}
    </>,
  ];

  const labels = isHungarian
    ? {
        title: "YellowSky",
        subtitle: "Dénes András",
        subtitleLink: "https://andrasdenes.com",
        storyParagraphs: storyParagraphsHu,
        storyEyebrow: "A rajzoló",
        storyLede: "Vonalról vonalra, kenderpapírra.",
        storyCaption: "Dénes András, Budapest",
        heroLine: "Építészeti rajzok, falra tervezve.",
        heroSub: "Minden kép előbb egy igazi szobában látszik — így tudod, hogy a tiéden is működik.",
        ctaLabel: "minőségi nyomatok vásárlása",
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
        storyEyebrow: "The artist",
        storyLede: "Line by line, on hemp paper.",
        storyCaption: "András Dénes, Budapest",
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

        {/* Content — an opaque printed page under the photograph.

            The story used to be a frosted pane floating over the hero: a
            translucent panel over a photograph of a framed print has nothing
            clean behind it to blur, so it read as a grey scrim and washed out
            its own text. It is a page now — full-bleed ink, one column, a
            portrait plate the copy wraps around, hairlines instead of glass.
            `backdrop-filter` survives only in the two header buttons, which
            sit over real photography. */}
        <div className="page-ground">
          <div className="page-column">
            <section id="story" className="story" style={{ scrollMarginTop: '24px' }}>
              <p className="story-eyebrow">
                <span className="story-eyebrow-rule" aria-hidden="true" />
                {labels.storyEyebrow}
              </p>

              <h2 className="story-lede">{labels.storyLede}</h2>

              <figure className="story-portrait">
                <Image
                  src="/andras-portrait.webp"
                  alt={isHungarian ? "Dénes András portréja" : "Portrait of András Dénes"}
                  width={1080}
                  height={1350}
                  sizes="(max-width: 640px) 42vw, 200px"
                  className="story-portrait-img"
                  draggable={false}
                />
                <figcaption>{labels.storyCaption}</figcaption>
              </figure>

              {labels.storyParagraphs.map((paragraph, idx) => (
                <p key={`story-${idx}`} className="story-p">
                  {paragraph}
                </p>
              ))}

            </section>

            {/* CTA — a ruled row between two hairlines, not a card */}
            <section className="story-cta">
              <Link href="/webshop" className="story-cta-link">
                <span className="story-cta-text">
                  <span className="story-cta-title">{labels.ctaTitle}</span>
                  <span className="story-cta-label">{labels.ctaLabel}</span>
                </span>
                <span className="story-cta-arrow" aria-hidden="true">→</span>
              </Link>
            </section>

            {/* Footer */}
            <footer className="story-footer">
              <div className="story-footer-trust">
                <span>
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  {language === "hu" ? "Ingyenes szállítás" : "Free shipping"}
                </span>
                <span>
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {language === "hu" ? "7–14 nap" : "7–14 days"}
                </span>
                <span>
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  {language === "hu" ? "Biztonságos fizetés" : "Secure checkout"}
                </span>
              </div>

              <div className="story-footer-base">
                <div className="story-footer-id">
                  <BrandMark size={22} className="shrink-0" />
                  <span className="story-footer-name">
                    © {currentYear} {language === "hu" ? "Dénes András" : "András Dénes"}
                  </span>
                  <span className="story-footer-tag">{labels.footerTagline}</span>
                </div>
                <div className="story-footer-legal">
                  <Link href="/privacy">{language === "hu" ? "Adatvédelem" : "Privacy"}</Link>
                  <Link href="/terms">{language === "hu" ? "ÁSZF" : "Terms"}</Link>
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

        /* ---- The printed page under the photograph --------------------
           Everything below the hero is one opaque surface. No
           backdrop-filter, no cards: full-bleed ink, a 68ch column,
           hairlines, and the yellow kept for the rule, the links and the
           one arrow. The bright edge at the top is deliberate: the photo
           ends, the page begins. */

        .page-ground {
          position: relative;
          background: #100f0e;
          border-top: 1px solid rgba(255, 203, 42, 0.55);
          padding: 0 1.5rem 6rem;
        }

        .page-column {
          max-width: 740px;
          margin: 0 auto;
        }

        .story {
          padding: clamp(2.75rem, 7vw, 4.5rem) 0 0;
        }

        .story-eyebrow {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #ffcb2a;
        }

        .story-eyebrow-rule {
          width: 2rem;
          height: 1px;
          background: currentColor;
          opacity: 0.55;
        }

        .story-lede {
          margin: 1rem 0 clamp(1.5rem, 4vw, 2rem);
          font-family: var(--font-outfit), var(--font-inter), sans-serif;
          font-size: clamp(1.65rem, 4.4vw, 2.25rem);
          font-weight: 600;
          line-height: 1.14;
          letter-spacing: -0.02em;
          color: #ffffff;
          text-wrap: balance;
        }

        /* The portrait plate. Floating it is the whole point: the copy
           runs down its right side and closes under it, so the picture and
           the statement share one block instead of stacking as two
           components. 248px is ~1/3 of the column — wide enough to read a
           face, narrow enough to leave a 50ch measure beside it. */
        .story-portrait {
          float: left;
          width: 200px;
          margin: 0.5rem 1.75rem 1.25rem 0;
          shape-outside: inset(0 round 2px);
        }

        .story-portrait-img {
          display: block;
          width: 100%;
          height: auto;
          border-radius: 2px;
          /* an outline, not a border: the hairline sits outside the image
             box and cannot change the plate's height */
          outline: 1px solid rgba(255, 255, 255, 0.16);
        }

        .story-portrait figcaption {
          margin-top: 0.6rem;
          font-size: 0.6875rem;
          line-height: 1.5;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.52);
        }

        .story-p {
          font-size: 1.125rem;
          line-height: 1.8;
          color: rgba(255, 255, 255, 0.87);
          text-wrap: pretty;
        }

        /* keeps A4-es / A3-as from breaking after their own hyphen */
        .nw {
          white-space: nowrap;
        }

        .story-p + .story-p {
          margin-top: 1.5em;
        }

        .story-p a,
        .story-link {
          color: #ffcb2a;
          text-decoration: underline;
          text-decoration-color: rgba(255, 203, 42, 0.4);
          text-decoration-thickness: 1px;
          text-underline-offset: 3px;
          transition: color 0.2s ease, text-decoration-color 0.2s ease;
        }

        .story-p a:hover,
        .story-link:hover {
          color: #ffe07a;
          text-decoration-color: currentColor;
        }

        /* an inline <button> that has to sit inside the sentence like a
           link: inherit every typographic property, drop every control
           affordance except the cursor */
        .story-link-button {
          font: inherit;
          letter-spacing: inherit;
          background: none;
          border: 0;
          padding: 0;
          margin: 0;
          cursor: pointer;
          text-align: inherit;
        }

        .story-cta {
          margin-top: clamp(2.5rem, 6vw, 3.5rem);
          border-top: 1px solid rgba(255, 255, 255, 0.14);
          border-bottom: 1px solid rgba(255, 255, 255, 0.14);
        }

        .story-cta-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          padding: 1.4rem 0.5rem;
          text-decoration: none;
          transition: background-color 0.25s ease;
        }

        .story-cta-text {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .story-cta-title {
          font-family: var(--font-outfit), var(--font-inter), sans-serif;
          font-size: clamp(1.25rem, 3vw, 1.4rem);
          font-weight: 600;
          letter-spacing: -0.01em;
          color: #ffffff;
          transition: color 0.2s ease;
        }

        .story-cta-label {
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.55);
        }

        .story-cta-arrow {
          font-size: 1.5rem;
          line-height: 1;
          color: #ffcb2a;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .story-cta-link:hover {
          background-color: rgba(255, 255, 255, 0.03);
        }

        .story-cta-link:hover .story-cta-arrow,
        .story-cta-link:focus-visible .story-cta-arrow {
          transform: translateX(6px);
        }

        .story-cta-link:hover .story-cta-title,
        .story-cta-link:focus-visible .story-cta-title {
          color: #ffcb2a;
        }

        .story-footer {
          margin-top: clamp(3rem, 7vw, 4.5rem);
          padding-top: 2rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .story-footer-trust {
          display: flex;
          flex-wrap: wrap;
          gap: 0.7rem 1.75rem;
          font-size: 0.75rem;
          color: rgba(255, 255, 255, 0.68);
        }

        .story-footer-trust span {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
        }

        .story-footer-trust svg {
          color: #ffcb2a;
        }

        .story-footer-base {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1rem 1.5rem;
          margin-top: 2.25rem;
        }

        .story-footer-id {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.65rem;
        }

        .story-footer-name {
          font-size: 0.6875rem;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #ffffff;
        }

        .story-footer-tag {
          font-size: 0.6875rem;
          letter-spacing: 0.06em;
          color: rgba(255, 255, 255, 0.5);
        }

        .story-footer-legal {
          display: flex;
          gap: 1.25rem;
          font-size: 0.6875rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.5);
        }

        /* 11px uppercase links are 15px tall on their own — a WCAG 2.2 target
           has to be 24px, so the padding is the hit area, not decoration */
        .story-footer-legal a {
          display: inline-block;
          padding: 5px 2px;
          transition: color 0.2s ease;
        }

        .story-footer-legal a:hover {
          color: #ffffff;
        }

        @media (max-width: 640px) {
          .page-ground {
            padding: 0 1.25rem 4.5rem;
          }
          .story-portrait {
            float: none;
            width: 58%;
            max-width: 230px;
            margin: 0 0 1.5rem;
          }
          .story-portrait figcaption {
            font-size: 0.625rem;
            letter-spacing: 0.06em;
          }
          .story-p {
            font-size: 1rem;
            line-height: 1.7;
          }
          .story-footer-base {
            flex-direction: column;
            align-items: flex-start;
            gap: 1.25rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .story-cta-arrow,
          .story-cta-title {
            transition: none;
          }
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