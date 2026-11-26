import { ArrowRight } from 'lucide-react';
import { siteConfig } from '../config';
import { scrollToInterest } from '../utils/tracking';
import { PhotoSlot } from './PlaceholderSlot';

export function HeroSection() {
  return (
    <section
      id="top"
      aria-labelledby="hero-headline"
      className="px-2 sm:px-3 md:px-4 lg:px-5 pt-2 sm:pt-3 pb-4 sm:pb-5"
    >
      <div className="relative overflow-hidden w-full min-h-[100svh] flex items-center rounded-[28px] sm:rounded-[36px] bg-gradient-to-br from-ink-plum via-ink-plum to-deep-plum text-on-dark">
        {/* Soft berry radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 82% 22%, color-mix(in srgb, var(--berry) 48%, transparent), transparent 54%)',
          }}
        />

        <div className="relative z-10 w-full max-w-[1440px] min-[1920px]:max-w-[1680px] mx-auto px-6 md:px-10 lg:px-16 py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-8 lg:gap-12 items-center">
            <div className="flex flex-col items-start">
              <p
                style={{ animationDelay: '0ms' }}
                className="kws-hero-stagger text-[11px] sm:text-xs font-medium uppercase tracking-[0.08em] text-on-dark-muted"
              >
                <span>{siteConfig.brand.name}</span>
                <span aria-hidden="true" className="mx-2 text-orchid">
                  ·
                </span>
                <span>{siteConfig.brand.programme}</span>
              </p>

              <h1
                id="hero-headline"
                style={{ animationDelay: '60ms' }}
                className="kws-hero-stagger mt-4 sm:mt-5 font-display font-light text-[clamp(2.25rem,4.4vw,4.15rem)] leading-[1.06] tracking-[-0.02em] text-surface-white text-balance"
              >
                {siteConfig.hero.headline}
              </h1>

              <p
                style={{ animationDelay: '130ms' }}
                className="kws-hero-stagger mt-4 sm:mt-5 text-[15px] sm:text-base lg:text-[17px] leading-[1.6] sm:leading-[1.65] text-on-dark-muted max-w-[58ch]"
              >
                {siteConfig.hero.supportingText}
              </p>

              <div
                style={{ animationDelay: '200ms' }}
                className="kws-hero-stagger mt-6 sm:mt-8"
              >
                <button
                  type="button"
                  data-cta="hero-interest"
                  onClick={() => scrollToInterest('hero')}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-full bg-surface-white text-ink-plum text-xs font-medium uppercase tracking-[0.08em] whitespace-nowrap hover:bg-blush hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] transition-all duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-white"
                >
                  <span>{siteConfig.hero.ctaLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="relative pb-2 sm:pb-6 lg:pb-10">
                <div
                  style={{ animationDelay: '180ms' }}
                  className="kws-hero-stagger"
                >
                  <PhotoSlot
                    src={siteConfig.heroImage}
                    alt={siteConfig.hero.photoAlt}
                    placeholderLabel={siteConfig.hero.photoPlaceholderLabel}
                    variant="hero"
                    eager
                    objectPosition={siteConfig.heroImagePosition}
                    width={1600}
                    height={1067}
                    className="w-full aspect-[4/4.5] sm:aspect-[4/4.4] lg:aspect-[4/4.6] rounded-t-[999px] rounded-b-[28px] border border-arch-border"
                  >
                    {/* Subtle --deep-plum tint at the sides */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, color-mix(in srgb, var(--deep-plum) 36%, transparent) 0%, transparent 18%, transparent 82%, color-mix(in srgb, var(--deep-plum) 36%, transparent) 100%)',
                      }}
                    />
                    {/* Soft gradient overlay from --ink-plum at bottom edge fading to transparent over lower 35% */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          'linear-gradient(to top, var(--ink-plum) 0%, color-mix(in srgb, var(--ink-plum) 58%, transparent) 16%, transparent 35%)',
                      }}
                    />
                  </PhotoSlot>
                </div>

                {/* Four floating translucent glass cards overlapping the lower-left edge of the arch */}
                <div
                  aria-label="Programme snapshot"
                  className="relative z-10 -mt-7 mx-1.5 sm:mx-4 lg:mx-0 lg:mt-0 lg:absolute lg:-left-8 lg:right-8 lg:bottom-0 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3"
                >
                  {siteConfig.hero.detailCards.map((item, idx) => (
                    <div
                      key={item.label}
                      style={{ animationDelay: `${260 + idx * 60}ms` }}
                      className="kws-hero-stagger flex items-center justify-center text-center min-h-[54px] rounded-2xl border border-glass-border bg-ink-plum/80 backdrop-blur-sm px-3 py-2.5 shadow-[0_10px_28px_rgba(28,25,21,0.22)]"
                    >
                      <span className="text-xs sm:text-[13px] font-medium text-surface-white leading-snug">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
