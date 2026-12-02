'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BANNERS, type Banner } from '@/lib/banners';
import { cn } from '@/lib/utils';

// 메인 맨 위 배너. 가운데 배너가 크게, 양옆 배너가 살짝 걸쳐 보이고 끝없이 돈다.
// 내용은 src/lib/banners.ts 에서 바꾼다.
const AUTOPLAY_MS = 5000;

const toneClass: Record<NonNullable<Banner['tone']>, string> = {
  orange: 'bg-primary text-white',
  dark: 'bg-ink text-white dark:bg-bg-300',
  cream: 'bg-primary-soft text-gr-100',
};

export default function BannerCarousel({ banners = BANNERS }: { banners?: Banner[] }) {
  const n = banners.length;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [wrapW, setWrapW] = useState(0);
  // 너비를 잰 뒤부터 움직임을 켠다 (처음 열 때 배너가 미끄러져 들어오지 않도록)
  const [ready, setReady] = useState(false);
  // 배너를 3벌 이어 붙이고 가운데 벌에서 출발한다. 끝에 닿으면 몰래 가운데 벌로 돌아온다.
  const [pos, setPos] = useState(n);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const drag = useRef<{ x: number; dx: number } | null>(null);
  const [dragX, setDragX] = useState(0);
  const justDragged = useRef(false);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWrapW(el.clientWidth));
    ro.observe(el);
    setWrapW(el.clientWidth);
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const mobile = wrapW > 0 && wrapW < 720;
  const gap = mobile ? 8 : 16;
  const slideW = Math.max(0, Math.min(960, wrapW - (mobile ? 40 : 200)));

  const go = useCallback((d: number) => {
    setAnimate(true);
    setPos((p) => p + d);
  }, []);

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setInterval(() => go(1), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, n, go]);

  // 넘김 효과가 끝나면 가운데 벌로 순간 이동
  const onTransitionEnd = () => {
    if (pos < n || pos >= 2 * n) {
      setAnimate(false);
      setPos((p) => ((p % n) + n) % n + n);
    }
  };
  useEffect(() => {
    if (!animate) requestAnimationFrame(() => setAnimate(true));
  }, [animate]);

  if (n === 0) return null;

  const slides = n > 1 ? [...banners, ...banners, ...banners] : banners;
  const current = n > 1 ? pos : 0;
  const offset = wrapW / 2 - slideW / 2 - current * (slideW + gap) + dragX;
  const active = ((pos % n) + n) % n;

  const onPointerDown = (e: React.PointerEvent) => {
    if (n < 2) return;
    drag.current = { x: e.clientX, dx: 0 };
    setPaused(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    drag.current.dx = e.clientX - drag.current.x;
    if (Math.abs(drag.current.dx) > 6) {
      setAnimate(false);
      setDragX(drag.current.dx);
    }
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    setDragX(0);
    setAnimate(true);
    setPaused(false);
    if (d && Math.abs(d.dx) > 6) {
      justDragged.current = true;
      setTimeout(() => (justDragged.current = false), 0);
      if (Math.abs(d.dx) > 50) go(d.dx < 0 ? 1 : -1);
    }
  };

  return (
    <section aria-roledescription="carousel" aria-label="배너">
      <div
        ref={wrapRef}
        className="relative touch-pan-y select-none overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className={cn('flex', animate && ready && 'transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)]')}
          style={{ gap, transform: `translateX(${offset}px)`, visibility: wrapW ? 'visible' : 'hidden' }}
          onTransitionEnd={onTransitionEnd}
        >
          {slides.map((b, i) => {
            const isCenter = i === current;
            return (
              <div
                key={`${b.id}-${i}`}
                className={cn('shrink-0 transition-opacity duration-500', isCenter ? 'opacity-100' : 'opacity-40')}
                style={{ width: slideW }}
                aria-hidden={!isCenter}
              >
                <BannerSlide
                  banner={b}
                  interactive={isCenter}
                  onClick={(e) => {
                    if (justDragged.current) {
                      e.preventDefault();
                      return;
                    }
                    if (!isCenter) {
                      e.preventDefault();
                      go(i - current);
                    }
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {n > 1 && (
        <div className="mt-3 flex justify-center gap-1.5">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`${i + 1}번째 배너`}
              aria-current={i === active}
              onClick={() => go(i - active)}
              className={cn('h-1 rounded-full transition-all duration-300', i === active ? 'w-8 bg-primary' : 'w-4 bg-gr-500 hover:bg-gr-400')}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function BannerSlide({
  banner: b,
  interactive,
  onClick,
}: {
  banner: Banner;
  interactive: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  const external = b.href?.startsWith('http');
  const className = cn(
    'group relative flex h-[104px] w-full overflow-hidden rounded-2xl md:h-[128px]',
    toneClass[b.tone ?? 'orange'],
    (b.href || !interactive) && 'cursor-pointer',
  );

  const inner = b.image ? (
    <img src={b.image} alt={b.small ?? ''} draggable={false} className="h-full w-full object-cover" />
  ) : (
    <div className="flex h-full w-full items-center justify-between gap-4 px-5 md:px-10">
      <div className="min-w-0">
        {b.small && <p className="text-caption opacity-75 md:text-caption-lg-500">{b.small}</p>}
        {b.title && (
          <p className="mt-1 line-clamp-2 text-body-600 leading-snug md:text-heading-md">{b.title}</p>
        )}
      </div>
      {b.href && (
        <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 transition-transform group-hover:translate-x-0.5 md:flex">
          <ArrowUpRight size={20} />
        </span>
      )}
    </div>
  );

  if (b.href)
    return (
      <a
        href={b.href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        tabIndex={interactive ? 0 : -1}
        draggable={false}
        onClick={onClick}
        className={className}
      >
        {inner}
      </a>
    );
  return (
    <div onClick={onClick} className={className}>
      {inner}
    </div>
  );
}
