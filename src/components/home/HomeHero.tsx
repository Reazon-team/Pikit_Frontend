'use client';

import { useOpenDetail } from '@/hooks/useOpenDetail';
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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

function HeroSlides({ items }: { items: PromptListItem[] | null }) {
  const openDetail = useOpenDetail();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [hover, setHover] = useState(false);
  const total = items?.length ?? 0;

  // 사진이 옆으로 날아가며 자리를 바꾸도록: 바뀌기 직전 사진 위치를 재 두고(before),
  // 새 자리에 그려진 뒤 그 차이만큼 되돌렸다가 제자리로 미끄러지게 한다.
  const photoEls = useRef(new Map<number, HTMLElement>());
  const touchX = useRef<number | null>(null);
  const before = useRef<Map<number, DOMRect> | null>(null);
  const regPhoto = (id: number) => (el: HTMLElement | null) => {
    if (el) photoEls.current.set(id, el);
    else photoEls.current.delete(id);
  };

  const change = useCallback(
    (next: (i: number) => number, d: 1 | -1) => {
      if (!total) return;
      const rects = new Map<number, DOMRect>();
      photoEls.current.forEach((el, id) => rects.set(id, el.getBoundingClientRect()));
      before.current = rects;
      setDir(d);
      setIndex((i) => next(i));
    },
    [total],
  );
  const go = useCallback((d: number) => change((i) => (i + d + total) % total, d > 0 ? 1 : -1), [change, total]);
  const goTo = (i: number) => i !== index && change(() => i, i > index ? 1 : -1);

  useLayoutEffect(() => {
    const prev = before.current;
    before.current = null;
    if (!prev || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    photoEls.current.forEach((el, id) => {
      const from = prev.get(id);
      const to = el.getBoundingClientRect();
      if (!to.width) return;
      // 휴대폰처럼 양옆 카드가 숨어 있으면(이전 자리 크기 0) 날아오지 않고 넘기는 방향에서 밀려 들어온다
      if (!from || !from.width) {
        el.animate(
          [
            { transform: `translateX(${dir * 24}%)`, opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' },
        );
        return;
      }
      const dx = from.left - to.left;
      // 반대쪽 끝에서 끝으로 넘어가는 사진(한 바퀴 돈 것)은 날아가지 않고 바깥에서 살짝 들어온다
      if (Math.sign(dx) === -dir && Math.abs(dx) > to.width) {
        el.animate(
          [
            { transform: `translateX(${dir * 40}px)`, opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' },
        );
        return;
      }
      el.animate(
        [
          {
            transformOrigin: 'top left',
            transform: `translate(${dx}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
          },
          { transformOrigin: 'top left', transform: 'none' },
        ],
        { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' },
      );
    });
  }, [index, dir]);

  const p = items?.[index];
  // 6초마다 다음 장. 마우스를 올리면 멈춘다.
  useEffect(() => {
    if (hover || total < 2) return;
    const t = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [hover, total, go, index]);

  // 가운데 장 양옆에 보일 장(돌아가며). 3개면 양옆 1개씩, 5개 이상이면 2개씩.
  const side = Math.min(2, Math.floor((total - 1) / 2));
  const at = (o: number) => (items ? items[(index + o + total) % total] : undefined);
  const offsets = [...Array.from({ length: side }, (_, k) => -(side - k)), 0, ...Array.from({ length: side }, (_, k) => k + 1)];

  // 크기는 뒤판(모양)과 앞판(내용)이 똑같이 써야 겹친다
  const SIDE_SIZE = ['h-[360px] w-[96px]', 'h-[260px] w-[72px]'];
  const CENTER_SIZE = 'w-full max-w-[940px] lg:h-[450px]';
  const shapeOf = (o: number) => (o === 0 ? cn(CENTER_SIZE, 'rounded-3xl') : cn(SIDE_SIZE[Math.abs(o) - 1], 'rounded-2xl'));

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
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
      <div className="relative">
        {/* 뒤판(PC): 카드 모양 + 카드 사이를 잇는 목. 물방울 필터로 이어진 곳이 거미줄처럼 녹아 붙는다 */}
        <svg aria-hidden width="0" height="0" className="absolute">
          <filter id="hero-goo" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
          </filter>
        </svg>
        {side > 0 && (
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden items-center justify-center lg:flex" style={{ filter: 'url(#hero-goo)' }}>
            {offsets.map((o, i) => (
              <Fragment key={o}>
                {i > 0 && <span className="h-7 w-4 shrink-0 bg-white dark:bg-bg-300" />}
                <div className={cn('shrink-0 bg-white dark:bg-bg-300', shapeOf(o))} />
              </Fragment>
            ))}
          </div>
        )}

        {/* 앞판: 실제 내용 (PC 에서는 바탕 없이 뒤판 위에 겹친다) */}
        <div className="relative flex items-center justify-center">
          {offsets.map((o, i) => {
            const gap = i > 0 && <span className="hidden w-4 shrink-0 lg:block" />;
            if (o !== 0) {
              const it = at(o);
              if (!it) return null;
              return (
                <Fragment key={o}>
                  {gap}
                  <button
                    type="button"
                    onClick={() => go(o)}
                    aria-label={`${it.title} 보기`}
                    className={cn(
                      'hidden shrink-0 p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-primary lg:block',
                      shapeOf(o),
                    )}
                  >
                    <span key={it.id} ref={regPhoto(it.id)} className="relative block h-full w-full overflow-hidden rounded-xl opacity-80 transition-opacity hover:opacity-100">
                      <img src={it.afterImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    </span>
                  </button>
                </Fragment>
              );
            }
            return (
              <Fragment key={0}>
                {gap}
                {/* 가운데 큰 카드: 왼쪽 글, 오른쪽 사진 */}
                <button
                  type="button"
                  onClick={() => p && openDetail(p.id)}
                  aria-label={p ? `${p.title} 자세히 보기` : '불러오는 중'}
                  className={cn(
                    'group grid shrink gap-4 border border-line-100 bg-white p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary dark:bg-bg-300 md:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)] md:p-4',
                    shapeOf(0),
                    side > 0 && 'lg:border-transparent lg:bg-transparent lg:dark:bg-transparent',
                  )}
                >
                  <div className="relative order-2 aspect-[4/3] w-full md:order-none md:col-start-2 md:row-start-1 lg:aspect-auto lg:h-full">
                    {p ? (
                      <span key={p.id} ref={regPhoto(p.id)} className="absolute inset-0 z-10 overflow-hidden rounded-2xl bg-bg-300">
                        <img src={p.afterImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                      </span>
                    ) : (
                      <div className="skeleton absolute inset-0 rounded-2xl" />
                    )}
                  </div>

                  <div
                    key={`t-${index}`}
                    className="order-1 flex flex-col px-1 pt-1 md:order-none md:col-start-1 md:row-start-1 md:px-3 md:py-3"
                    style={{ animation: `${dir > 0 ? 'hero-text-next' : 'hero-text-prev'} .6s cubic-bezier(.22,1,.36,1) both` }}
                  >
                    {p ? (
                      <>
                        <p className="flex items-center gap-1 text-caption-lg-500 font-semibold text-primary">
                          <FlameIcon size={20} className="-my-0.5" />
                          요즘 인기 {index + 1}위
                        </p>
                        <h2 className="mt-2 break-keep text-heading-lg text-gr-100 md:text-heading-xl">{p.title}</h2>
                        <div className="mt-4 flex flex-col gap-4 md:mt-auto">
                          {p.description && (
                            <p className="line-clamp-3 break-keep text-body-400 leading-[1.6] text-gr-200">{decodeEntities(p.description)}</p>
                          )}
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
                    ) : (
                      <div className="h-20" />
                    )}
                  </div>
                </button>
              </Fragment>
            );
          })}
        </div>
      </div>

      {/* 아래 가운데: 지금 장은 길고 주황, 나머지는 짧은 회색 막대 */}
      {total > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2 md:mt-8">
          {items!.map((it, i) => (
            <button
              key={it.id}
              type="button"
              aria-label={`${i + 1}번째 보기`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => goTo(i)}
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
    </div>
  );
}
