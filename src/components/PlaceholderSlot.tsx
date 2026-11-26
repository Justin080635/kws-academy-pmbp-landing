import { type ReactNode, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface LogoSlotProps {
  src: string;
  alt: string;
  placeholderLabel: string;
  variant?: 'mark' | 'full';
}

export function LogoSlot({
  src,
  alt,
  placeholderLabel,
  variant = 'mark',
}: LogoSlotProps) {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={alt}
        width={variant === 'mark' ? 520 : 535}
        height={variant === 'mark' ? 482 : 569}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={
          variant === 'mark'
            ? 'h-8 sm:h-9 w-auto object-contain shrink-0 select-none'
            : 'h-20 sm:h-24 w-auto object-contain shrink-0 select-none'
        }
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border border-dashed border-plum-border-strong bg-blush text-ink-plum font-medium uppercase whitespace-nowrap shrink-0 ${
        variant === 'mark'
          ? 'px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-[11px] tracking-[0.04em] sm:tracking-[0.06em]'
          : 'px-4 py-2 text-xs tracking-[0.06em]'
      }`}
    >
      {placeholderLabel}
    </span>
  );
}

interface PhotoSlotProps {
  src: string;
  alt: string;
  placeholderLabel: string;
  className?: string;
  variant?: 'hero' | 'card';
  lazy?: boolean;
  eager?: boolean;
  objectPosition?: string;
  width?: number;
  height?: number;
  children?: ReactNode;
}

export function PhotoSlot({
  src,
  alt,
  placeholderLabel,
  className = '',
  variant = 'hero',
  lazy = false,
  eager = false,
  objectPosition = '50% 20%',
  width = 800,
  height = 1000,
  children,
}: PhotoSlotProps) {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          decoding="async"
          loading={eager ? 'eager' : lazy ? 'lazy' : undefined}
          fetchPriority={eager ? 'high' : undefined}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          style={{ objectPosition }}
          className="h-full w-full object-cover"
        />
        {children}
      </div>
    );
  }

  const isHero = variant === 'hero';

  return (
    <div
      role="img"
      aria-label={alt || placeholderLabel}
      className={`relative overflow-hidden flex flex-col items-center justify-center text-center select-none ${
        isHero
          ? 'bg-gradient-to-br from-deep-plum via-ink-plum to-deep-plum border border-glass-border'
          : 'bg-gradient-to-br from-blush via-surface-white to-blush border border-plum-border'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: isHero
            ? 'radial-gradient(circle at 28% 24%, color-mix(in srgb, var(--berry) 38%, transparent), transparent 52%)'
            : 'radial-gradient(circle at 30% 25%, color-mix(in srgb, var(--berry) 12%, transparent), transparent 60%)',
        }}
      />
      <div className="relative z-10 flex flex-col items-center gap-2 px-4">
        <span
          className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${
            isHero
              ? 'border-glass-border bg-glass-surface text-orchid'
              : 'border-plum-border-strong bg-surface-white text-berry'
          }`}
        >
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
