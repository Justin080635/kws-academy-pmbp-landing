import { MessageCircle } from 'lucide-react';
import { siteConfig } from '../config';
import { buildWhatsAppUrl } from '../utils/form';
import { trackEvent } from '../utils/tracking';

export function WhatsAppButton() {
  const href = buildWhatsAppUrl(
    siteConfig.whatsapp.number,
    siteConfig.whatsapp.message,
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={siteConfig.whatsapp.floatingLabel}
      onClick={() => trackEvent('whatsapp_click', { location: 'floating' })}
      className="fixed bottom-4 right-4 z-30 inline-flex items-center justify-center gap-2 min-h-[48px] min-w-[48px] w-12 h-12 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-full bg-berry text-surface-white border border-surface-white/25 shadow-[0_10px_28px_rgba(67,36,51,0.28)] hover:bg-berry-hover hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-plum"
    >
      <MessageCircle className="h-5 w-5 text-surface-white shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline text-xs font-medium uppercase tracking-[0.08em] whitespace-nowrap">
        {siteConfig.whatsapp.footerLabel}
      </span>
    </a>
  );
}
