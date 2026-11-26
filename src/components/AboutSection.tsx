import type { CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../config';
import { scrollToInterest } from '../utils/tracking';
import { useRevealOnce } from '../utils/useReveal';
import { PhotoSlot } from './PlaceholderSlot';

export function AboutSection() {
  const introReveal = useRevealOnce<HTMLDivElement>(0.02);
  const arcReveal = useRevealOnce<HTMLDivElement>(0.02);
  const developReveal = useRevealOnce<HTMLDivElement>(0.02);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="px-2 sm:px-3 md:px-4 lg:px-5 pb-4 sm:pb-5 scroll-mt-24"
    >
      <div className="w-full rounded-[28px] sm:rounded-[36px] bg-surface-white border border-plum-border overflow-x-clip">
        <div className="max-w-[1440px] min-[1920px]:max-w-[1680px] mx-auto px-6 md:px-10 lg:px-16 py-10 sm:py-14 lg:py-20">
          {/* About Intro */}
          <div
            ref={introReveal.ref}
            className={`grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start transition-[opacity,transform] duration-500 ease-out ${
              introReveal.isVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-3'
            }`}
          >
            <div className="lg:col-span-5">
              <h2
                id="about-heading"
                className="font-display font-light text-[clamp(1.75rem,3.2vw,2.9rem)] leading-[1.12] tracking-[-0.015em] text-ink-plum text-balance"
              >
                {siteConfig.about.heading}
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-4 text-[15px] sm:text-base lg:text-[17px] leading-[1.65] text-near-black max-w-[65ch]">
              {siteConfig.about.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  style={{ transitionDelay: `${idx * 60}ms` }}
                  className={`transition-[opacity,transform] duration-500 ease-out ${
                    introReveal.isVisible
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-3'
                  }`}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* Who is it for? — True Circular Arc on Desktop, Scroll-Snap Row on Mobile */}
          <div
            ref={arcReveal.ref}
            className="mt-14 sm:mt-16 pt-10 sm:pt-14 border-t border-plum-border"
          >
            <h3 className="font-display font-normal text-xl sm:text-2xl tracking-tight text-ink-plum text-center">
              {siteConfig.about.audienceHeading}
            </h3>

            {/* Mobile (< 768px): Horizontal scroll-snap row with alternating ±2deg tilts */}
            <div className="mt-7 md:hidden">
              <div
                aria-label={siteConfig.about.audienceHeading}
                className="flex gap-4 overflow-x-auto snap-x snap-mandatory py-5 px-4 -mx-6 no-scrollbar"
              >
                {siteConfig.about.audienceCards.map((card, idx) => (
                  <article
                    key={card.id}
                    className={`snap-center shrink-0 w-[210px] aspect-[4/5] rounded-[20px] border border-plum-border-strong bg-blush p-2 shadow-[0_8px_22px_rgba(67,36,51,0.08)] flex flex-col relative overflow-hidden ${
                      idx % 2 === 0 ? '-rotate-2' : 'rotate-2'
                    }`}
                  >
                    <PhotoSlot
                      src={card.photoPath}
                      alt={card.photoAlt}
                      placeholderLabel={card.photoPlaceholderLabel}
                      variant="card"
                      width={597}
                      height={800}
                      className="w-full h-full rounded-[14px]"
                    />
                    <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
                      <p className="rounded-full bg-blush/95 border border-plum-border-strong px-3 py-1.5 text-[11px] font-medium leading-tight text-ink-plum text-center shadow-sm">
                        {card.label}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-6 flex flex-col items-center text-center gap-4">
                <p className="font-display font-light text-2xl tracking-[-0.015em] text-ink-plum">
                  {siteConfig.about.cohortHeadline}
                </p>
                <button
                  type="button"
                  data-cta="audience-interest"
                  onClick={() => scrollToInterest('audience')}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-full bg-berry text-surface-white text-xs font-medium uppercase tracking-[0.08em] whitespace-nowrap hover:bg-berry-hover hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] transition-all duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum"
                >
                  <span>{siteConfig.about.ctaLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* Desktop (>= 768px): True Circular Arc around bottom-centre + concentric tick ring + concave CTA */}
            <div
              aria-label={siteConfig.about.audienceHeading}
              style={
                {
                  '--R': 'clamp(380px, 38vw, 640px)',
                  '--card-w': 'clamp(150px, 13vw, 230px)',
                  height: 'calc(var(--R) + var(--card-w) * 0.625 + 48px)',
                } as CSSProperties
              }
              className="hidden md:block relative overflow-visible mx-auto w-full mt-6"
            >
              {/* Concentric tick-mark ring behind cards at inner edge */}
              <div
                aria-hidden="true"
                style={{
                  width: 'calc((var(--R) - var(--card-w) * 0.68) * 2)',
                  height: 'calc((var(--R) - var(--card-w) * 0.68) * 2)',
                  clipPath: 'inset(0 0 50% 0)',
                }}
                className="kws-arc-ticks pointer-events-none absolute left-1/2 top-full -translate-x-1/2 -translate-y-1/2 rounded-full"
              />

              {/* Six cards placed along the true circle */}
              {siteConfig.about.audienceCards.map((card, idx) => (
                <article
                  key={card.id}
                  data-visible={arcReveal.isVisible ? 'true' : 'false'}
                  style={
                    {
                      '--theta': `${card.tiltDeg}deg`,
                      transitionDelay: arcReveal.isVisible ? `${idx * 70}ms` : '0ms',
                    } as CSSProperties
                  }
                  className="kws-arc-card aspect-[4/5] rounded-[20px] border border-plum-border-strong bg-blush p-1.5 shadow-[0_10px_28px_rgba(67,36,51,0.09)] hover:shadow-[0_18px_38px_rgba(67,36,51,0.18)] overflow-hidden"
                >
                  <PhotoSlot
                    src={card.photoPath}
                    alt={card.photoAlt}
                    placeholderLabel={card.photoPlaceholderLabel}
                    variant="card"
                    width={597}
                    height={800}
                    className="w-full h-full rounded-[15px]"
                  />
                  <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex justify-center">
                    <p className="rounded-full bg-blush/95 border border-plum-border-strong px-2.5 py-1 text-[10px] lg:text-[11px] font-medium leading-tight text-ink-plum text-center shadow-sm">
                      {card.label}
                    </p>
                  </div>
                </article>
              ))}

              {/* Concave center headline + CTA inside the arc */}
              <div
                className={`absolute bottom-4 lg:bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center text-center gap-4 w-full max-w-md px-4 transition-[opacity,transform] duration-500 ease-out ${
                  arcReveal.isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-3'
                }`}
              >
                <p className="font-display font-light text-[clamp(1.5rem,2.4vw,2.25rem)] tracking-[-0.015em] text-ink-plum text-balance">
                  {siteConfig.about.cohortHeadline}
                </p>
                <button
                  type="button"
                  data-cta="audience-interest"
                  onClick={() => scrollToInterest('audience')}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-full bg-berry text-surface-white text-xs font-medium uppercase tracking-[0.08em] whitespace-nowrap hover:bg-berry-hover hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] transition-all duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum"
                >
                  <span>{siteConfig.about.ctaLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>

          {/* What will you develop? — Numbered 01–06 rows with blush hover tint & arrow shift */}
          <div
            ref={developReveal.ref}
            className="mt-14 sm:mt-16 pt-10 sm:pt-14 border-t border-plum-border"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
              <div className="lg:col-span-4">
                <h3
                  className={`font-display font-light text-2xl sm:text-3xl tracking-[-0.015em] text-ink-plum transition-[opacity,transform] duration-500 ease-out ${
                    developReveal.isVisible
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-3'
                  }`}
                >
                  {siteConfig.about.developHeading}
                </h3>
              </div>

              <ol className="lg:col-span-8 divide-y divide-plum-border border-y border-plum-border">
                {siteConfig.about.developItems.map((item, idx) => (
                  <li
                    key={item.number}
                    style={{ transitionDelay: `${idx * 45}ms` }}
                    className={`group flex items-center justify-between gap-4 py-4 sm:py-5 px-3 -mx-3 rounded-xl hover:bg-blush/75 transition-[opacity,transform,background-color] duration-300 ease-out ${
                      developReveal.isVisible
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-3'
                    }`}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                      <span className="text-xs sm:text-sm font-semibold text-berry tabular-nums shrink-0">
                        {item.number}
                      </span>
                      <span className="text-[15px] sm:text-lg font-medium text-near-black leading-snug">
                        {item.title}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 sm:h-5 sm:w-5 text-berry shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
