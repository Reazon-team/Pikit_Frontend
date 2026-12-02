'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import FlameIcon from '@/components/ui/FlameIcon';
import { promptApi } from '@/lib/api';
import { useUIStore } from '@/stores/uiStore';
import IconButton from '@/components/ui/IconButton';

import type { PromptListItem } from '@/types';

const AUTOPLAY_MS = 6000;

// 메인 맨 위(헤더 바로 아래) 요즘 인기 프롬프트 넘겨 보기. 연한 살구색 → 흰색 바탕 위에
// 왼쪽 제목, 가운데 큰 사진(16:9), 오른쪽 아래 넘기기. 헤더에서 "홈"일 때만 보인다.
export default function HomeHero() {
  const kind = useUIStore((s) => s.promptKind);
  const [items, setItems] = useState<PromptListItem[] | null>(null);

  useEffect(() => {
    promptApi
      .popular({ limit: 4 })
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  const showSlides = kind === 'home' && (items === null || items.length > 0);
  if (!showSlides) return null;

  return (
    <section className="relative">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 bottom-0 bg-[linear-gradient(to_bottom,var(--color-primary-tint)_45%,var(--color-bg-100))]"
      />
      <div className="relative mx-auto max-w-[1280px] px-4 md:px-6">
        {showSlides && <HeroSlides items={items} />}
      </div>
    </section>
  );
}

function HeroSlides({ items }: { items: PromptListItem[] | null }) {
  const openDetail = useUIStore((s) => s.openDetail);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = items?.length ?? 0;

  const go = useCallback((d: number) => total && setIndex((i) => (i + d + total) % total), [total]);

  useEffect(() => {
    if (paused || total < 2) return;
    const t = setInterval(() => go(1), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, total, go, index]);

  const p = items?.[index];
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="grid gap-5 pb-2 pt-8 md:grid-cols-[1fr_minmax(0,560px)_1fr] md:items-end md:gap-10 md:pt-14 lg:grid-cols-[1fr_minmax(0,640px)_1fr]"
    >
      {/* 왼쪽: 순위 + 제목 */}
      <div key={`t-${index}`} className="animate-[fade-in_.4s_ease-out] md:self-center md:pb-[60px]">
        {p ? (
          <>
            <p className="flex items-center gap-1 text-caption-lg-500 font-semibold text-primary">
              <FlameIcon size={20} className="-my-0.5" />
              요즘 인기 {index + 1}위
            </p>
            <h2 className="mt-2 break-keep text-heading-lg text-gr-100 md:text-heading-xl">{p.title}</h2>
          </>
        ) : (
          <div className="h-20" />
        )}
      </div>

      {/* 가운데: 큰 사진 */}
      <button
        type="button"
        onClick={() => p && openDetail(p.id)}
        aria-label={p ? `${p.title} 자세히 보기` : '불러오는 중'}
        className="group relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-line-100 bg-bg-300 outline-none transition-shadow duration-200 hover:shadow-[0_8px_24px_-8px_rgba(0,0,0,.18)] focus-visible:ring-2 focus-visible:ring-primary"
      >
        {p ? (
          <img key={p.id} src={p.afterImageUrl} alt="" className="absolute inset-0 h-full w-full animate-[fade-in_.4s_ease-out] object-cover" />
        ) : (
          <div className="skeleton absolute inset-0" />
        )}
      </button>

      {/* 오른쪽 아래: 넘기기 */}
      <div className="flex h-full flex-col justify-end gap-5 md:items-end">
        {total > 1 && (
          <div className="flex items-center justify-end gap-2">
            <IconButton variant="outline" label="이전" onClick={() => go(-1)}>
              <ChevronLeft size={18} />
            </IconButton>
            <span className="min-w-[52px] text-center text-caption-lg-500 tabular-nums text-gr-300">
              <span className="text-gr-100">{pad(index + 1)}</span> / {pad(total)}
            </span>
            <IconButton variant="outline" label="다음" onClick={() => go(1)}>
              <ChevronRight size={18} />
            </IconButton>
          </div>
        )}
      </div>
    </div>
  );
}
