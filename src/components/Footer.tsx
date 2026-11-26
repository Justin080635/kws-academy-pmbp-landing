import { MessageCircle } from 'lucide-react';
import { siteConfig } from '../config';
import { buildWhatsAppUrl } from '../utils/form';
import { trackEvent } from '../utils/tracking';
import { LogoSlot } from './PlaceholderSlot';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const whatsappHref = buildWhatsAppUrl(
    siteConfig.whatsapp.number,
    siteConfig.whatsapp.message,
  );

  return (
    <footer className="px-2 sm:px-3 md:px-4 lg:px-5 pb-20 sm:pb-6">
      <div className="w-full rounded-[28px] sm:rounded-[36px] bg-blush border border-plum-border">
        <div className="max-w-[1440px] min-[1920px]:max-w-[1680px] mx-auto px-6 md:px-10 lg:px-16 py-8 sm:py-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex flex-col items-start gap-3">
            <LogoSlot
              src={siteConfig.brand.logoFullPath}
              alt={siteConfig.brand.logoAlt}
              placeholderLabel={siteConfig.brand.logoPlaceholderLabel}
              variant="full"
            />
            <p className="text-sm font-medium text-ink-plum">
              {siteConfig.footer.programmeTitle}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={siteConfig.whatsapp.floatingLabel}
              onClick={() => trackEvent('whatsapp_click', { location: 'footer' })}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-berry bg-surface-white text-xs font-medium uppercase tracking-[0.08em] text-berry hover:bg-berry hover:text-surface-white hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.98] transition-all duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">
                {siteConfig.whatsapp.footerLabel} · {siteConfig.whatsapp.displayNumber}
              </span>
            </a>

            <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-plum tabular-nums">
              © {siteConfig.footer.copyrightName} {currentYear}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
