import { ArrowRight } from 'lucide-react';
import { siteConfig } from '../config';
import { scrollToInterest } from '../utils/tracking';
import { useRevealOnce } from '../utils/useReveal';

export function ProgrammeInfoSection() {
  const reveal = useRevealOnce<HTMLDivElement>(0.02);

  return (
    <section
      id="programme"
      aria-labelledby="programme-heading"
      className="px-2 sm:px-3 md:px-4 lg:px-5 pb-4 sm:pb-5 scroll-mt-24"
    >
      <div
        ref={reveal.ref}
        className="w-full rounded-[28px] sm:rounded-[36px] bg-gradient-to-br from-ink-plum to-deep-plum text-on-dark"
      >
        <div className="max-w-[1440px] min-[1920px]:max-w-[1680px] mx-auto px-6 md:px-10 lg:px-16 py-10 sm:py-14 lg:py-16">
          <div
            className={`flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-6 sm:pb-8 border-b border-orchid/35 transition-[opacity,transform] duration-500 ease-out ${
              reveal.isVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-3'
            }`}
          >
            <h2
              id="programme-heading"
              className="font-display font-light text-[clamp(1.6rem,2.8vw,2.5rem)] tracking-[-0.015em] text-surface-white"
            >
              {siteConfig.programmeInfo.heading}
            </h2>
            <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.08em] text-on-dark-muted">
              {siteConfig.brand.programme}
            </p>
          </div>

          <dl className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-8 gap-y-6">
            {siteConfig.programmeInfo.details.map((item, idx) => (
              <div
                key={item.label}
                style={{ transitionDelay: `${idx * 60}ms` }}
                className={`pb-5 border-b border-orchid/25 flex flex-col gap-1.5 transition-[opacity,transform] duration-500 ease-out ${
                  reveal.isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-3'
                }`}
              >
                <dt className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.08em] text-on-dark-muted">
                  {item.label}
                </dt>
                <dd
                  className={`font-display font-normal text-xl sm:text-2xl tracking-[-0.01em] text-surface-white ${
                    item.tabular ? 'tabular-nums' : ''
                  }`}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div
            style={{ transitionDelay: '300ms' }}
            className={`mt-8 sm:mt-10 rounded-2xl border border-orchid/30 bg-ink-plum/45 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 transition-[opacity,transform] duration-500 ease-out ${
              reveal.isVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-3'
            }`}
          >
            <div className="max-w-2xl">
              <h3 className="font-display font-light text-[clamp(1.35rem,2.2vw,1.9rem)] leading-[1.2] tracking-[-0.015em] text-surface-white">
                {siteConfig.programmeInfo.enquiry.heading}
              </h3>
              <p className="mt-2 text-sm sm:text-[15px] leading-[1.6] text-on-dark-muted">
                {siteConfig.programmeInfo.enquiry.supportingText}
              </p>
            </div>

            <button
              type="button"
              data-cta="programme-enquiry"
              onClick={() => scrollToInterest('programme')}
              className="group shrink-0 inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-full bg-surface-white text-ink-plum text-xs font-medium uppercase tracking-[0.08em] whitespace-nowrap hover:bg-blush hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] transition-all duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-white"
            >
              <span>{siteConfig.programmeInfo.enquiry.ctaLabel}</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
