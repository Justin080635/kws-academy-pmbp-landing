import { useEffect, useState } from 'react';
import { siteConfig } from '../config';
import { scrollToInterest } from '../utils/tracking';
import { LogoSlot } from './PlaceholderSlot';

export function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-2 sm:top-3 z-40 px-2 sm:px-3 md:px-4 lg:px-5 pt-2">
      <div
        className={`w-full rounded-full border transition-all duration-200 ease-out ${
          scrolled
            ? 'bg-surface-white/98 border-plum-border-strong shadow-[0_10px_30px_rgba(67,36,51,0.12)]'
            : 'bg-surface-white/92 border-plum-border shadow-[0_4px_18px_rgba(67,36,51,0.06)]'
        } backdrop-blur-md`}
      >
        <div className="max-w-[1440px] min-[1920px]:max-w-[1680px] mx-auto px-3 sm:px-6 md:px-10 lg:px-16 py-2 flex items-center justify-between gap-2 md:gap-8">
          <a
            href="#top"
            aria-label={siteConfig.brand.logoAlt}
            className="inline-flex items-center rounded-full py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum shrink-0"
          >
            <LogoSlot
              src={siteConfig.brand.logoMarkPath}
              alt={siteConfig.brand.logoAlt}
              placeholderLabel={siteConfig.brand.logoPlaceholderLabel}
              variant="mark"
            />
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-8 text-xs font-medium uppercase tracking-[0.08em] text-ink-plum"
          >
            {siteConfig.header.navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap shrink-0 py-1 hover:text-berry hover:underline underline-offset-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum rounded-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            data-cta="header-interest"
            onClick={() => scrollToInterest('header')}
            className="inline-flex items-center justify-center min-h-[40px] sm:min-h-[42px] px-3.5 sm:px-5 py-2 rounded-full bg-berry text-surface-white text-[10px] sm:text-xs font-medium uppercase tracking-[0.05em] sm:tracking-[0.08em] whitespace-nowrap shrink-0 hover:bg-berry-hover hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] transition-all duration-150 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum"
          >
            {siteConfig.header.ctaLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
