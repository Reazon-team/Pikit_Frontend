'use client';

import { useOpenDetail } from '@/hooks/useOpenDetail';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Copy, Eye } from 'lucide-react';
import { cn, decodeEntities } from '@/lib/utils';
import { formatCount } from '@/components/cards/PromptCard';
import FlameIcon from '@/components/ui/FlameIcon';
import { promptApi } from '@/lib/api';
import { useUIStore } from '@/stores/uiStore';

import type { PromptListItem } from '@/types';

const AUTOPLAY_MS = 6000;

// 메인 맨 위(헤더 바로 아래) 요즘 인기 프롬프트 넘겨 보기. 연한 살구색 → 흰색 바탕 위에
// 가운데 큰 카드(왼쪽 글·오른쪽 사진 4:3) + 양옆 다른 장 세로 사진(누르면 그 장으로, PC만) + 아래 막대 표시. 헤더에서 "홈"일 때만 보인다.
export default function HomeHero() {
  const kind = useUIStore((s) => s.promptKind);
  const [items, setItems] = useState<PromptListItem[] | null>(null);

  useEffect(() => {
    promptApi
      .popular({ limit: 3 })
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  const showSlides = kind === 'home' && (items === null || items.length > 0);
  if (!showSlides) return null;

  return (
    // 배경을 헤더 뒤(-64px)까지 끌어올려 헤더가 그라데이션 위에 떠 보이게
    <section className="relative -mt-16 pt-16">
      <div aria-hidden className="hero-glow absolute inset-0" />
      <div className="relative mx-auto max-w-[1280px] px-4 md:px-6">
        {showSlides && <HeroSlides items={items} />}
      </div>
    </section>
  );
}

// 넘김 움직임: 카드 틀·사진·이어진 목이 모두 같은 시간·같은 곡선으로 움직여야 자연스럽다
const MOVE = '650ms cubic-bezier(.22,1,.36,1)';
const GAP = 16; // 카드 사이(이어진 목 길이)
const SIDE = { w: 96, h: 360 };
const CENTER_H = 450;
const PAD = 16; // 가운데 카드 안쪽 여백

function useIsDesktop() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(min-width: 1024px)');
    const on = () => setV(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return v;
}

function HeroSlides({ items }: { items: PromptListItem[] | null }) {
  const openDetail = useOpenDetail();
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const total = items?.length ?? 0;
  const desktop = useIsDesktop();

  const go = useCallback((d: number) => total && setIndex((i) => (i + d + total) % total), [total]);

  // 6초마다 다음 장. 직접 넘기거나 막대를 누르면 그때부터 다시 6초를 센다.
  // (마우스를 올리면 멈추던 것은 뺐다: 큰 영역이라 늘 멈춰 있었고, 휴대폰은 한 번 누르면 계속 멈췄다)
  useEffect(() => {
    if (total < 2) return;
    const t = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [total, go, index]);

  const p = items?.[index];

  return (
    <div
      // 휴대폰: 옆으로 밀어서 넘기기
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        if (start == null) return;
        const dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
      className="pb-2 pt-8 md:pt-14"
    >
      {!items ? (
        <div className="skeleton h-[420px] rounded-3xl lg:h-[450px]" />
      ) : desktop ? (
        <DesktopTrack items={items} index={index} onGo={go} onOpen={openDetail} />
      ) : (
        <MobileTrack items={items} index={index} onOpen={openDetail} />
      )}

      {/* 아래 가운데: 지금 장은 길고 주황, 나머지는 짧은 회색 막대 */}
      {total > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2 md:mt-8">
          {items!.map((it, i) => (
            <button
              key={it.id}
              type="button"
              aria-label={`${i + 1}번째 보기`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => setIndex(i)}
              className="flex h-6 items-center"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-all duration-300 ease-out',
                  i === index ? 'w-10 bg-primary' : 'w-3 bg-gr-400 hover:bg-gr-300',
                )}
              />
            </button>
          ))}
        </div>
      )}
      {p && <span className="sr-only" aria-live="polite">{`요즘 인기 ${index + 1}위 ${p.title}`}</span>}
    </div>
  );
}

// 가운데 카드 안 글(순위·제목·미리보기·숫자)
function HeroText({ p, rank }: { p: PromptListItem; rank: number }) {
  return (
    <>
      <p className="flex items-center gap-1 text-caption-lg-500 font-semibold text-primary">
        <FlameIcon size={20} className="-my-0.5" />
        요즘 인기 {rank}위
      </p>
      <h2 className="mt-2 break-keep text-heading-lg text-gr-100 md:text-heading-xl">{p.title}</h2>
      <div className="mt-4 flex flex-col gap-4 md:mt-auto">
        {p.description && <p className="line-clamp-3 break-keep text-body-400 leading-[1.6] text-gr-200">{decodeEntities(p.description)}</p>}
        <div className="flex items-center gap-4 text-caption-lg-500 tabular-nums text-gr-300">
          {p.viewCount !== undefined && (
            <span className="flex items-center gap-1.5" title="확인한 사람">
              <Eye size={16} aria-hidden />
              {formatCount(p.viewCount)}명
            </span>
          )}
          <span className="flex items-center gap-1.5" title="복사한 사람">
            <Copy size={15} aria-hidden />
            {formatCount(p.copyCount)}명
          </span>
        </div>
      </div>
    </>
  );
}

// PC: 카드마다 자리(가운데 / 왼쪽 / 오른쪽)를 계산해 위치·크기를 바꾸면, 카드 전체가 미끄러지며 커지고 작아진다.
// 뒤판(물방울 필터)은 같은 자리에 같은 움직임으로 카드 모양만 그려서, 카드 사이 목이 늘었다 붙었다 한다.
function DesktopTrack({
  items,
  index,
  onGo,
  onOpen,
}: {
  items: PromptListItem[];
  index: number;
  onGo: (d: number) => void;
  onOpen: (id: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const total = items.length;
  const hasSides = total >= 3;
  const centerW = Math.min(940, Math.max(0, width - (hasSides ? 2 * (SIDE.w + GAP) : 0)));
  const centerL = (width - centerW) / 2;
  const textW = (centerW - PAD * 3) / 2.65;

  // 각 장의 자리: 0 가운데, -1 왼쪽, 1 오른쪽 (3개 기준. 2개면 0·1, 1개면 0)
  const offsetOf = (i: number) => {
    const o = (i - index + total) % total;
    return hasSides && o === total - 1 ? -1 : o;
  };
  // 왼쪽 끝 → 오른쪽 끝처럼 반대편으로 건너뛰는 장은 미끄러지지 않고 새로 나타나게(번호를 올려 다시 그린다)
  // (이전 자리를 기억해 두고 index 가 바뀔 때 한 번만 계산 — React 의 "이전 값으로 상태 고치기" 방식)
  const [track, setTrack] = useState<{ index: number; off: Record<number, number>; gen: Record<number, number> }>({
    index: -1,
    off: {},
    gen: {},
  });
  if (track.index !== index) {
    const off: Record<number, number> = {};
    const gen = { ...track.gen };
    items.forEach((it, i) => {
      const prev = track.off[it.id];
      const now = offsetOf(i);
      if (prev !== undefined && Math.abs(now - prev) > 1) gen[it.id] = (gen[it.id] ?? 0) + 1;
      off[it.id] = now;
    });
    setTrack({ index, off, gen });
  }

  const boxOf = (o: number) =>
    o === 0
      ? { left: centerL, top: 0, width: centerW, height: CENTER_H, radius: 24 }
      : o < 0
        ? { left: centerL - GAP - SIDE.w, top: (CENTER_H - SIDE.h) / 2, width: SIDE.w, height: SIDE.h, radius: 16 }
        : { left: centerL + centerW + GAP, top: (CENTER_H - SIDE.h) / 2, width: SIDE.w, height: SIDE.h, radius: 16 };
  const photoOf = (o: number, b: ReturnType<typeof boxOf>) =>
    o === 0
      ? { left: PAD * 2 + textW, top: PAD, width: b.width - PAD * 3 - textW, height: b.height - PAD * 2, radius: 16 }
      : { left: 6, top: 6, width: b.width - 12, height: b.height - 12, radius: 12 };

  const moving = (extra?: string): CSSProperties => ({
    transition: `left ${MOVE}, top ${MOVE}, width ${MOVE}, height ${MOVE}, border-radius ${MOVE}${extra ? `, ${extra}` : ''}`,
  });

  const cards = items.map((it, i) => {
    const o = offsetOf(i);
    const b = boxOf(o);
    return { it, i, o, b, ph: photoOf(o, b), key: `${it.id}-${track.gen[it.id] ?? 0}` };
  });

  return (
    <div ref={ref} className="relative" style={{ height: CENTER_H }}>
      {width > 0 && (
        <>
          <svg aria-hidden width="0" height="0" className="absolute">
            <filter id="hero-goo" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
              <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
            </filter>
          </svg>

          {/* 뒤판: 카드 모양 + 가운데 카드 양옆 목 */}
          {hasSides && (
            <div aria-hidden className="pointer-events-none absolute inset-0" style={{ filter: 'url(#hero-goo)' }}>
              {[centerL - GAP, centerL + centerW].map((x) => (
                <span key={x} className="absolute h-7 bg-white dark:bg-bg-300" style={{ left: x, width: GAP, top: CENTER_H / 2 - 14 }} />
              ))}
              {cards.map(({ key, b }) => (
                <div
                  key={key}
                  className="absolute animate-[fade-in_.5s_ease-out] bg-white dark:bg-bg-300"
                  style={{ left: b.left, top: b.top, width: b.width, height: b.height, borderRadius: b.radius, ...moving() }}
                />
              ))}
            </div>
          )}

          {/* 앞판: 실제 내용 */}
          {cards.map(({ it, i, o, b, ph, key }) => {
            const center = o === 0;
            return (
              <div
                key={key}
                className={cn(
                  'absolute animate-[fade-in_.5s_ease-out] overflow-hidden',
                  center ? 'z-10' : 'z-0',
                  !hasSides && 'border border-line-100 bg-white dark:bg-bg-300',
                )}
                style={{ left: b.left, top: b.top, width: b.width, height: b.height, borderRadius: b.radius, ...moving() }}
              >
                <button
                  type="button"
                  onClick={() => (center ? onOpen(it.id) : onGo(o))}
                  aria-label={center ? `${it.title} 자세히 보기` : `${it.title} 보기`}
                  className="absolute inset-0 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                />
                {/* 글: 가운데일 때만 보인다. 너비는 고정이라 움직이는 동안 줄바꿈이 흔들리지 않는다 */}
                <div
                  className="pointer-events-none absolute flex flex-col px-3 py-3"
                  style={{
                    left: PAD,
                    top: PAD,
                    width: textW,
                    height: CENTER_H - PAD * 2,
                    opacity: center ? 1 : 0,
                    transform: center ? 'none' : `translateX(${o * 24}px)`,
                    transition: `opacity ${center ? '450ms 200ms' : '200ms'} ease-out, transform ${MOVE}`,
                  }}
                >
                  <HeroText p={it} rank={i + 1} />
                </div>
                {/* 사진: 카드와 같은 움직임으로 자리·크기가 바뀐다 */}
                <div
                  className={cn('pointer-events-none absolute overflow-hidden bg-bg-300', !center && 'opacity-80')}
                  style={{ left: ph.left, top: ph.top, width: ph.width, height: ph.height, borderRadius: ph.radius, ...moving(`opacity ${MOVE}`) }}
                >
                  <img src={it.afterImageUrl} alt="" className="h-full w-full object-cover" />
                </div>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

// 휴대폰·좁은 화면: 카드를 한 줄로 늘어놓고 줄 전체를 옆으로 밀어 넘긴다.
// 끝 → 처음(또는 처음 → 끝)도 같은 방향으로 한 칸만 넘어가도록 양 끝에 복사본을 하나씩 붙이고,
// 복사본에 도착하면 움직임 없이 진짜 자리로 몰래 옮긴다(되감기처럼 쓩 돌아가지 않게).
function MobileTrack({ items, index, onOpen }: { items: PromptListItem[]; index: number; onOpen: (id: number) => void }) {
  const total = items.length;
  const loop = total > 1;
  const slides = loop ? [items[total - 1], ...items, items[0]] : items;
  const [pos, setPos] = useState(loop ? index + 1 : 0);
  const [animate, setAnimate] = useState(true);
  const [last, setLast] = useState(index);

  if (last !== index) {
    let target = loop ? index + 1 : 0;
    if (loop && last === total - 1 && index === 0) target = total + 1; // 끝 → 처음: 오른쪽 복사본으로
    else if (loop && last === 0 && index === total - 1) target = 0; // 처음 → 끝: 왼쪽 복사본으로
    setLast(index);
    setAnimate(true);
    setPos(target);
  }

  const onEnd = () => {
    if (pos === total + 1) {
      setAnimate(false);
      setPos(1);
    } else if (loop && pos === 0) {
      setAnimate(false);
      setPos(total);
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl">
      <div
        className="flex"
        onTransitionEnd={(e) => e.target === e.currentTarget && onEnd()}
        style={{ transform: `translateX(-${pos * 100}%)`, transition: animate ? `transform ${MOVE}` : 'none' }}
      >
        {slides.map((it, k) => {
          const real = loop ? (k - 1 + total) % total : k;
          const active = k === pos;
          return (
            <div key={`${k}-${it.id}`} className="w-full shrink-0 px-px" aria-hidden={!active}>
              <button
                type="button"
                tabIndex={active ? 0 : -1}
                onClick={() => onOpen(it.id)}
                aria-label={`${it.title} 자세히 보기`}
                className="grid w-full gap-4 rounded-3xl border border-line-100 bg-white p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary dark:bg-bg-300 md:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)] md:p-4"
              >
                <div className="relative order-2 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-bg-300 md:order-none md:col-start-2 md:row-start-1">
                  <img src={it.afterImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                </div>
                <div className="order-1 flex flex-col px-1 pt-1 md:order-none md:col-start-1 md:row-start-1 md:px-3 md:py-3">
                  <HeroText p={it} rank={real + 1} />
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
