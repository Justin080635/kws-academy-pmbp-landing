import { Fragment, useEffect, useRef, useState } from 'react';
import { siteConfig } from '../config';

const MARQUEE_SPEED_PX_PER_SEC = 60;

export function KeywordStrip() {
  const items: readonly string[] = siteConfig.keywordStrip.items;
  const separator = siteConfig.keywordStrip.separator;

  const groupRef = useRef<HTMLDivElement>(null);
  const [repeatCount, setRepeatCount] = useState(2);
  const [durationSec, setDurationSec] = useState(40);

  useEffect(() => {
    const groupEl = groupRef.current;
    if (!groupEl || items.length === 0) return;

    const updateMetrics = () => {
      const groupWidth = groupEl.getBoundingClientRect().width;
      if (!groupWidth || groupWidth <= 0) return;

      const minGroupWidth = Math.max(
        typeof window !== 'undefined' ? window.innerWidth : 1920,
        1920,
      );

      // Ensure each group is wider than a 1920px viewport so -50% loop never shows a gap
      if (groupWidth < minGroupWidth + 160 && repeatCount < 8) {
        const singlePassWidth = groupWidth / repeatCount;
        const neededRepeats = Math.max(
          2,
          Math.ceil((minGroupWidth + 240) / Math.max(singlePassWidth, 1)),
        );
        if (neededRepeats > repeatCount) {
          setRepeatCount(neededRepeats);
          return;
        }
      }

      setDurationSec(Number((groupWidth / MARQUEE_SPEED_PX_PER_SEC).toFixed(2)));
    };

    updateMetrics();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateMetrics);
    observer.observe(groupEl);
    window.addEventListener('resize', updateMetrics);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateMetrics);
    };
  }, [items, repeatCount]);

  if (items.length === 0) return null;

  const renderGroup = (isCloneGroup: boolean) => {
    const repeats = Array.from({ length: repeatCount }, (_, index) => index);

    return (
      <div
        ref={isCloneGroup ? undefined : groupRef}
        aria-hidden={isCloneGroup ? 'true' : undefined}
        className={`kws-marquee-group font-display font-light uppercase text-[clamp(28px,4vw,56px)] leading-[1.1] tracking-[0.14em] text-on-dark ${
          isCloneGroup ? 'kws-marquee-group-clone' : ''
        }`}
      >
        {repeats.map((repeatIdx) => {
          const isExtraRepeat = repeatIdx > 0;
          return (
            <div
              key={repeatIdx}
              aria-hidden={!isCloneGroup && isExtraRepeat ? 'true' : undefined}
              className={`flex items-center shrink-0 gap-x-6 sm:gap-x-9 pr-6 sm:pr-9 ${
                isExtraRepeat ? 'kws-marquee-repeat' : 'kws-marquee-first-repeat'
              }`}
            >
              {items.map((keyword, idx) => {
                const isLastKeyword = idx === items.length - 1;
                return (
                  <Fragment key={`${repeatIdx}-${idx}-${keyword}`}>
                    <span>{keyword}</span>
                    <span
                      aria-hidden="true"
                      className={`text-orchid text-[0.72em] leading-none shrink-0 ${
                        !isExtraRepeat && isLastKeyword
                          ? 'kws-marquee-trailing-sep'
                          : ''
                      }`}
                    >
                      {separator}
                    </span>
                  </Fragment>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      aria-label={items.join(', ')}
      className="px-2 sm:px-3 md:px-4 lg:px-5 pb-4 sm:pb-5"
    >
      <div className="kws-marquee w-full rounded-[28px] sm:rounded-[36px] bg-ink-plum border border-on-dark-border overflow-hidden py-5 sm:py-6 md:py-7">
        <div className="kws-marquee-viewport w-full">
          <div
            className="kws-marquee-track"
            style={{ '--marquee-duration': `${durationSec}s` } as React.CSSProperties}
          >
            {renderGroup(false)}
            {renderGroup(true)}
          </div>
        </div>
      </div>
    </div>
  );
}
