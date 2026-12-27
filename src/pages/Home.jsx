import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, MapPin, Phone, Clock, Banknote, Scale, ShieldCheck, Sparkles, Leaf } from 'lucide-react';
import NutScene from '../components/three/NutScene';
import LiteHeroFallback from '../components/three/LiteHeroFallback';
import { detectDeviceTier } from '../lib/deviceTier';
import { SHOP_INFO } from '../lib/shopInfo';
import Footer from '../components/Footer';

gsap.registerPlugin(ScrollTrigger);

const HERO_VARIANTS = [
  {
    id: 'gold',
    label: 'Badam Gold',
    dot: '#d1a438',
    tagline: 'Sun-dried California & jumbo almonds in 3 curated qualities.',
  },
  {
    id: 'leaf',
    label: 'Pista Leaf',
    dot: '#4d7c3f',
    tagline: 'Naturally split roasted pistachios, bright green inside.',
  },
  {
    id: 'roast',
    label: 'Walnut Roast',
    dot: '#6e3820',
    tagline: 'Rich walnut halves & creamy ivory whole cashews.',
  },
];

const SHOWCASE_CATEGORIES = [
  {
    name: 'Badam',
    subtitle: 'Almonds',
    qualities: '3 Qualities • 250g / 500g / 1kg',
    image: '/images/almonds.jpg',
    tint: 'rgba(200, 154, 46, 0.22)',
  },
  {
    name: 'Pista',
    subtitle: 'Pistachios',
    qualities: '3 Qualities • 250g / 500g / 1kg',
    image: '/images/pistachios.jpg',
    tint: 'rgba(77, 124, 63, 0.22)',
  },
  {
    name: 'Cashew',
    subtitle: 'Mundhiri',
    qualities: '3 Qualities • 250g / 500g / 1kg',
    image: '/images/cashews.jpg',
    tint: 'rgba(185, 155, 107, 0.24)',
  },
  {
    name: 'Walnut',
    subtitle: 'Akroot',
    qualities: '3 Qualities • 250g / 500g / 1kg',
    image: '/images/walnuts.jpg',
    tint: 'rgba(87, 51, 34, 0.22)',
  },
];

const GALLERY_SLIDES = [
  {
    num: '01 / 04',
    title: 'Badam (Almonds)',
    detail: 'Standard • Premium • Royal — Whole raw crunch',
    image: '/images/almonds.jpg',
    category: 'Badam',
  },
  {
    num: '02 / 04',
    title: 'Pista (Pistachios)',
    detail: 'Standard • Premium • Royal — Split-shell roasted',
    image: '/images/pistachios.jpg',
    category: 'Pista',
  },
  {
    num: '03 / 04',
    title: 'Cashew (Mundhiri)',
    detail: 'Standard • Premium • Royal — Creamy whole ivory',
    image: '/images/cashews.jpg',
    category: 'Cashew',
  },
  {
    num: '04 / 04',
    title: 'Walnut (Akroot)',
    detail: 'Standard • Premium • Royal — Crisp golden halves',
    image: '/images/walnuts.jpg',
    category: 'Walnut',
  },
];

export default function Home() {
  const [theme, setTheme] = useState('gold');
  const [tier, setTier] = useState('high');
  const [activeSlide, setActiveSlide] = useState(0);
  const rootRef = useRef(null);
  const heroClipRef = useRef(null);

  useEffect(() => {
    setTier(detectDeviceTier());
  }, []);

  // GSAP scroll-driven choreography inspired by the Verve template
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero card inset on scroll out
      if (heroClipRef.current) {
        gsap.to(heroClipRef.current, {
          borderRadius: '28px',
          scale: 0.96,
          ease: 'none',
          scrollTrigger: {
            trigger: heroClipRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }

      // Editorial bento cards soft reveal
      gsap.from('.bento-reveal', {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.bento-grid',
          start: 'top 80%',
          once: true,
        },
      });

      // Manifesto reveal
      gsap.from('.manifesto-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.manifesto-section',
          start: 'top 82%',
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const currentVariant = useMemo(
    () => HERO_VARIANTS.find((v) => v.id === theme) || HERO_VARIANTS[0],
    [theme]
  );

  const marqueeItems = [
    'Badam • 3 Qualities',
    'Pista • 3 Qualities',
    'Cashew • 3 Qualities',
    'Walnut • 3 Qualities',
    '250g / 500g / 1kg',
    'Cash on Delivery Only',
    'Ariyalur, Tamil Nadu',
    'Open 10 AM – 10 PM',
  ];

  const isLightInk = theme === 'gold';

  return (
    <div ref={rootRef} data-theme={theme} className="theme-morph bg-[#fdfaf5] text-[#24140e]">
      {/* ================= HERO (100svh Verve Editorial + 3D Scene) ================= */}
      <section className="relative bg-[#fdfaf5]">
        <div
          ref={heroClipRef}
          className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between theme-morph"
          style={{
            background:
              'radial-gradient(circle at 74% 38%, var(--fl-mid) 0%, var(--fl-top) 52%, var(--fl-bot) 100%)',
          }}
        >
          {/* Subtle dappled studio leaf shadows (replaces raster backdrop cleanly & zero extra download) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-18 mix-blend-multiply"
          >
            <ellipse cx="1220" cy="140" rx="260" ry="90" transform="rotate(-24 1220 140)" fill="#24140e" />
            <ellipse cx="1310" cy="290" rx="210" ry="70" transform="rotate(-14 1310 290)" fill="#24140e" />
            <ellipse cx="1090" cy="760" rx="340" ry="95" transform="rotate(14 1090 760)" fill="#24140e" />
            <ellipse cx="180" cy="820" rx="260" ry="80" transform="rotate(-12 180 820)" fill="#24140e" />
          </svg>

          {/* Editorial directional gradient ramps & grain */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[62%] lg:w-[48%] hero-ramp-left theme-morph" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] hero-ramp-bottom theme-morph" />
          <div className="film-grain absolute inset-0" aria-hidden="true" />

          {/* Interactive 3D Floating Nuts Layer */}
          <div className="absolute inset-0 z-10">
            {tier === 'fallback' ? (
              <LiteHeroFallback />
            ) : (
              <NutScene tier={tier} theme={theme} fallback={<LiteHeroFallback />} />
            )}
          </div>

          {/* Interactive touch hint */}
          <div
            className="hidden sm:flex items-center gap-2 absolute top-24 right-6 lg:right-10 z-20 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border pointer-events-none"
            style={{
              backgroundColor: isLightInk ? 'rgba(36,20,14,0.12)' : 'rgba(253,250,245,0.14)',
              borderColor: isLightInk ? 'rgba(36,20,14,0.18)' : 'rgba(253,250,245,0.22)',
              color: 'var(--fl-ink)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{tier === 'fallback' ? 'Light mode for fast loading' : 'Tap or drag the floating nuts'}</span>
          </div>

          {/* Foreground Hero UI */}
          <div
            className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 sm:pt-32 pb-8 sm:pb-12 flex-1 flex flex-col justify-between gap-10 pointer-events-none"
            style={{ color: 'var(--fl-ink)' }}
          >
            {/* Top-left headline */}
            <div className="max-w-xl lg:max-w-2xl">
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] mb-4 opacity-90"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--fl-pop)' }}
                />
                <span>{SHOP_INFO.address} • {SHOP_INFO.timing}</span>
              </div>

              <h1 className="text-[2.6rem] sm:text-6xl lg:text-[5.25rem] font-light leading-[0.96] tracking-[-0.03em]">
                {SHOP_INFO.name}
              </h1>

              <p className="mt-4 sm:mt-5 text-base sm:text-lg font-medium max-w-md opacity-88 leading-relaxed">
                Badam, Pista, Cashew &amp; Walnut — each in 3 hand-sorted qualities and 250g, 500g, or 1kg packs.
              </p>

              {/* Shop details pill row */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-semibold pointer-events-auto">
                <a
                  href={SHOP_INFO.telHref}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full backdrop-blur-md border transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: isLightInk ? 'rgba(253,250,245,0.45)' : 'rgba(27,15,10,0.4)',
                    borderColor: isLightInk ? 'rgba(36,20,14,0.16)' : 'rgba(253,250,245,0.2)',
                  }}
                >
                  <Phone className="w-3.5 h-3.5" />
                  {SHOP_INFO.phone}
                </a>
                <span
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full backdrop-blur-md border"
                  style={{
                    backgroundColor: isLightInk ? 'rgba(253,250,245,0.45)' : 'rgba(27,15,10,0.4)',
                    borderColor: isLightInk ? 'rgba(36,20,14,0.16)' : 'rgba(253,250,245,0.2)',
                  }}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  Cash on Delivery Only
                </span>
              </div>
            </div>

            {/* Bottom Band: 3-stat bar (left) + variant switcher & CTAs (right) */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              {/* 3-stat editorial bar */}
              <div className="grid grid-cols-3 gap-4 sm:gap-7 max-w-lg">
                <div className="border-l pl-3 sm:pl-4" style={{ borderColor: 'currentColor' }}>
                  <div className="text-3xl sm:text-5xl font-light tracking-tight leading-none">
                    4
                  </div>
                  <div className="text-xs sm:text-sm font-medium opacity-80 mt-1.5">
                    Core Nuts
                  </div>
                </div>
                <div className="border-l pl-3 sm:pl-4" style={{ borderColor: 'currentColor' }}>
                  <div className="text-3xl sm:text-5xl font-light tracking-tight leading-none">
                    3
                  </div>
                  <div className="text-xs sm:text-sm font-medium opacity-80 mt-1.5">
                    Qualities Each
                  </div>
                </div>
                <div className="border-l pl-3 sm:pl-4" style={{ borderColor: 'currentColor' }}>
                  <div className="text-3xl sm:text-5xl font-light tracking-tight leading-none">
                    10<span className="text-base sm:text-xl font-normal">–10</span>
                  </div>
                  <div className="text-xs sm:text-sm font-medium opacity-80 mt-1.5">
                    Daily Hours
                  </div>
                </div>
              </div>

              {/* Right — Variant switcher & primary CTAs */}
              <div className="max-w-md space-y-4 pointer-events-auto">
                <p className="text-sm sm:text-base font-semibold leading-snug opacity-90">
                  {currentVariant.tagline}
                </p>

                {/* Verve-style radiogroup theme switcher */}
                <div
                  className="flex flex-wrap gap-2"
                  role="radiogroup"
                  aria-label="Hero mood switcher"
                >
                  {HERO_VARIANTS.map((variant) => {
                    const active = variant.id === theme;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setTheme(variant.id)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer"
                        style={{
                          backgroundColor: active
                            ? 'var(--fl-ink)'
                            : isLightInk
                            ? 'rgba(253,250,245,0.48)'
                            : 'rgba(27,15,10,0.42)',
                          color: active ? 'var(--fl-top)' : 'var(--fl-ink)',
                          borderColor: active
                            ? 'transparent'
                            : isLightInk
                            ? 'rgba(36,20,14,0.2)'
                            : 'rgba(253,250,245,0.25)',
                        }}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: variant.dot,
                            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.2)',
                          }}
                        />
                        {variant.label}
                      </button>
                    );
                  })}
                </div>

                {/* CTAs */}
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to="/products"
                    className="vaagai-btn vaagai-btn-cream shadow-lg text-[#24140e] px-7 py-3.5"
                  >
                    Order Now
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href={SHOP_INFO.telHref}
                    className="text-sm font-bold underline underline-offset-4 hover:opacity-75 transition-opacity"
                  >
                    Call {SHOP_INFO.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SCROLLING MARQUEE RIBBON ================= */}
      <section className="py-8 sm:py-10 bg-white border-b border-[#24140e]/8 overflow-hidden" aria-label="Product highlights">
        <div className="marquee-track flex items-center gap-10 sm:gap-14 whitespace-nowrap text-[#b8ae9f] text-2xl sm:text-3xl font-semibold tracking-tight">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-4">
              <span className="w-2.5 h-2.5 rounded-full bg-[#c89a2e]/70" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </section>

      {/* ================= MANIFESTO / ABOUT ================= */}
      <section id="about" className="manifesto-section py-20 sm:py-28 px-5 sm:px-10 bg-[#fdfaf5]">
        <div className="manifesto-reveal max-w-4xl mx-auto text-center">
          <p className="text-xs font-bold uppercase tracking-[0.34em] text-[#8c7e70] mb-6 inline-flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#4d7c3f]" />
            About {SHOP_INFO.shortName}
          </p>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-light tracking-[-0.025em] leading-[1.1] text-[#24140e]">
            Four everyday dry fruits{' '}
            <span className="inline-flex align-middle w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#c89a2e] text-[#1b0f0a] items-center justify-center mx-1">
              <Leaf className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>{' '}
            in three honest qualities.{' '}
            <span className="text-[#96897a]">
              Simple online ordering from Ariyalur, with Cash on Delivery{' '}
              <span className="inline-flex align-middle w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-[#4d7c3f] text-white items-center justify-center mx-1">
                <Banknote className="w-5 h-5 sm:w-6 sm:h-6" />
              </span>{' '}
              and a quick confirmation call before dispatch.
            </span>
          </h2>
        </div>
      </section>

      {/* ================= 3-COLUMN EDITORIAL BENTO (NO FAKE REVIEWS) ================= */}
      <section className="bento-grid max-w-[1320px] mx-auto px-5 sm:px-10 pb-20 sm:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
          {/* Col 1: Photo card with floating white inset card */}
          <div className="bento-reveal relative rounded-[1.5rem] overflow-hidden min-h-[26rem] sm:min-h-[30rem] bg-[#3b2217] flex flex-col justify-between p-5">
            <img
              src="/images/almonds.jpg"
              alt="Freshly packed badam almonds"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#24140e]/55 via-transparent to-[#24140e]/65" />

            <div className="relative flex items-start justify-between">
              <span className="text-white font-extrabold italic uppercase tracking-wider text-sm">
                Vaagai Packs
              </span>
              <span className="w-10 h-10 rounded-xl bg-white text-[#24140e] inline-flex items-center justify-center shadow-md">
                <Scale className="w-5 h-5" />
              </span>
            </div>

            <div className="relative rounded-2xl bg-white p-5 shadow-xl">
              <p className="text-3xl sm:text-4xl font-light tracking-tight text-[#24140e]">
                250g · 500g · 1kg
              </p>
              <p className="text-sm text-[#6b5d50] mt-2 leading-relaxed">
                Choose exact pack sizes for every product and quality grade before adding to cart.
              </p>
            </div>
          </div>

          {/* Col 2: Warm cream quality pledge card (factual — zero fake testimonials) */}
          <div className="bento-reveal rounded-[1.5rem] bg-[#f0ece4] p-7 sm:p-8 min-h-[26rem] sm:min-h-[30rem] flex flex-col justify-between border border-[#24140e]/6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7c6d5f]">
                Straightforward Ordering
              </p>
              <p className="text-5xl sm:text-6xl font-light tracking-tight text-[#24140e] mt-3">
                3 Tiers
              </p>
              <p className="text-sm font-semibold text-[#573322] mt-2">
                Standard • Premium • Royal
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center -space-x-3">
                {['/images/almonds.jpg', '/images/pistachios.jpg', '/images/cashews.jpg', '/images/walnuts.jpg'].map(
                  (src, idx) => (
                    <img
                      key={src}
                      src={src}
                      alt=""
                      className="w-11 h-11 rounded-full object-cover border-2 border-[#f0ece4]"
                      style={{ zIndex: 4 - idx }}
                    />
                  )
                )}
              </div>
              <p className="text-xl sm:text-2xl font-normal leading-snug text-[#24140e]">
                Compare qualities side by side and pay only in cash when your order arrives.
              </p>
            </div>
          </div>

          {/* Col 3: Stacked gold/green + deep brown metric cards */}
          <div className="bento-reveal flex flex-col gap-5 sm:gap-6">
            <div className="flex-1 rounded-[1.5rem] bg-[#4d7c3f] text-white p-7 sm:p-8 flex flex-col justify-between min-h-[16rem]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">
                  Payment Method
                </span>
                <ShieldCheck className="w-6 h-6 text-[#deb957]" />
              </div>
              <div>
                <p className="text-4xl sm:text-5xl font-light tracking-tight">COD Only</p>
                <p className="text-sm text-white/85 mt-2 leading-relaxed">
                  No online payment required. Place your order online and we will call you to confirm.
                </p>
              </div>
            </div>

            <div className="rounded-[1.5rem] bg-[#24140e] text-[#f6f1e7] px-7 py-7 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#deb957] font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Open Daily
                </p>
                <p className="text-sm text-[#cfc1ae] mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> {SHOP_INFO.address}
                </p>
              </div>
              <p className="text-2xl sm:text-3xl font-light tracking-tight whitespace-nowrap">
                10–10
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4-COLUMN HAIRLINE PRODUCT SHOWCASE ================= */}
      <section className="border-y border-[#24140e]/10 bg-white">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#24140e]/10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#8c7e70] mb-2">
              Our 4 Core Products
            </p>
            <h2 className="text-3xl sm:text-5xl font-light tracking-tight text-[#24140e]">
              Pick your favorite, choose a quality.
            </h2>
          </div>
          <Link to="/products" className="vaagai-btn vaagai-btn-outline self-start sm:self-auto">
            View All Products
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#24140e]/10">
          {SHOWCASE_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="showcase-col group relative h-[22rem] lg:h-[34rem] p-6 sm:p-8 flex flex-col justify-between overflow-hidden focus-visible:outline-none"
              style={{ backgroundColor: cat.tint }}
            >
              {/* Reveal photo on hover */}
              <img
                src={cat.image}
                alt={`${cat.name} — ${cat.subtitle}`}
                loading="lazy"
                className="showcase-img absolute inset-0 w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#24140e]/75 via-[#24140e]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#573322] group-hover:text-[#deb957] transition-colors">
                  {cat.subtitle}
                </span>
                <span className="w-9 h-9 rounded-full bg-white/80 text-[#24140e] inline-flex items-center justify-center group-hover:bg-[#deb957] transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>

              {/* Visible mobile/idle preview thumbnail */}
              <div className="relative z-10 lg:group-hover:opacity-0 transition-opacity duration-300 flex items-center justify-center my-4">
                <img
                  src={cat.image}
                  alt=""
                  className="w-40 h-28 sm:w-44 sm:h-32 object-cover rounded-2xl shadow-lg border border-white/60"
                />
              </div>

              <div className="relative z-10">
                <h3 className="text-3xl sm:text-4xl font-light tracking-tight text-[#24140e] group-hover:text-white transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs font-semibold text-[#573322] group-hover:text-[#f6f1e7]/90 mt-1 transition-colors">
                  {cat.qualities}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ================= DEEP BROWN FEATURE GALLERY (Verve cylinder vibe) ================= */}
      <section className="relative bg-[#1b0f0a] text-[#f6f1e7] py-20 sm:py-28 px-5 sm:px-10 overflow-hidden">
        {/* Blurred active background */}
        <img
          src={GALLERY_SLIDES[activeSlide].image}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 blur-3xl scale-110 transition-all duration-700"
        />

        <div className="relative max-w-[1280px] mx-auto">
          <div className="text-center mb-10 sm:mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#deb957] mb-3">
              Every Pack, Up Close
            </p>
            <h2 className="text-3xl sm:text-5xl font-light tracking-tight">
              Sample listings ready for your order.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left index & controls */}
            <div className="lg:col-span-3 flex lg:flex-col items-center lg:items-start justify-between gap-4">
              <span className="text-2xl sm:text-3xl font-light tabular-nums text-[#deb957]">
                {GALLERY_SLIDES[activeSlide].num}
              </span>
              <div className="flex lg:flex-col gap-2">
                {GALLERY_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.title}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold text-left transition-all cursor-pointer ${
                      idx === activeSlide
                        ? 'bg-[#deb957] text-[#1b0f0a]'
                        : 'bg-white/10 text-[#f6f1e7]/80 hover:bg-white/20'
                    }`}
                  >
                    {slide.category}
                  </button>
                ))}
              </div>
            </div>

            {/* Center rounded 16:10 featured frame */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] rounded-[1.5rem] overflow-hidden shadow-[0_40px_80px_rgba(0,0,0,0.55)] border border-white/15">
                <img
                  src={GALLERY_SLIDES[activeSlide].image}
                  alt={GALLERY_SLIDES[activeSlide].title}
                  className="w-full h-full object-cover transition-transform duration-700"
                />
                <span className="absolute top-4 left-4 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#deb957] text-[#1b0f0a]">
                  Sample Product
                </span>
              </div>
            </div>

            {/* Right caption & CTA */}
            <div className="lg:col-span-3 text-center lg:text-left space-y-4">
              <h3 className="text-2xl sm:text-3xl font-light tracking-tight">
                {GALLERY_SLIDES[activeSlide].title}
              </h3>
              <p className="text-sm text-[#d6c6b2] leading-relaxed">
                {GALLERY_SLIDES[activeSlide].detail}
              </p>
              <Link
                to={`/products?category=${encodeURIComponent(GALLERY_SLIDES[activeSlide].category)}`}
                className="vaagai-btn vaagai-btn-outline-light"
              >
                Order {GALLERY_SLIDES[activeSlide].category}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= HOW ORDERING WORKS (3 Simple Steps) ================= */}
      <section className="bg-[#fdfaf5] py-20 sm:py-24 px-5 sm:px-10">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#8c7e70] mb-2">
                Simple Ordering
              </p>
              <h2 className="text-3xl sm:text-5xl font-light tracking-tight">
                No login needed.
              </h2>
            </div>
            <Link to="/products" className="vaagai-btn vaagai-btn-brown self-start sm:self-auto">
              Start Your Order
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Choose Product & Quality',
                desc: 'Pick Badam, Pista, Cashew, or Walnut, choose one of 3 qualities, select 250g / 500g / 1kg, and add to cart.',
              },
              {
                step: '02',
                title: 'Enter Delivery Details',
                desc: 'Fill in your Name, 10-digit Mobile Number, Address, and Available Time between 10 AM and 10 PM.',
              },
              {
                step: '03',
                title: 'Confirm & Cash on Delivery',
                desc: 'Review your order summary and confirm. We will call you to confirm before delivery. Pay cash on arrival.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-[1.5rem] bg-[#f0ece4] p-7 border border-[#24140e]/8 flex flex-col justify-between min-h-[14rem]"
              >
                <span className="text-xs font-bold tracking-[0.22em] text-[#a67b1b]">
                  STEP {item.step}
                </span>
                <div className="mt-6">
                  <h3 className="text-xl font-bold tracking-tight text-[#24140e]">{item.title}</h3>
                  <p className="text-sm text-[#6b5d50] mt-2 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
