'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PromptListItem, PromptSort } from '@/types';
import { promptApi } from '@/lib/api';
import PromptCard from '@/components/cards/PromptCard';
import PromptCardSkeleton, { PromptGridSkeleton } from '@/components/skeletons/PromptCardSkeleton';
import SlowServerNotice from '@/components/common/SlowServerNotice';
import CategoryTabs from './CategoryTabs';
import SortMenu from './SortMenu';
import { ALL_CATEGORY, CATEGORIES } from '@/lib/categories';

const PAGE_SIZE = 16;
const GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4';

// 전체 프롬프트 (기획서 7.2): 제목 + 정렬만. 스크롤하면 자동으로 더 불러온다.
export default function AllPromptsSection() {
  const [sort, setSort] = useState<Extract<PromptSort, 'popular' | 'latest'>>('popular');
  const [category, setCategory] = useState(ALL_CATEGORY);
  const [items, setItems] = useState<PromptListItem[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const requestId = useRef(0);

  const load = useCallback(
    async (nextPage: number, reset: boolean) => {
      const id = ++requestId.current;
      setLoading(true);
      setError(false);
      try {
        const res = await promptApi.list({ sort, category, page: nextPage, size: PAGE_SIZE });
        if (id !== requestId.current) return;
        setItems((prev) => (reset ? res.content : [...prev, ...res.content]));
        setPage(nextPage);
        setHasMore(nextPage + 1 < res.totalPages);
      } catch {
        if (id === requestId.current) setError(true);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [sort, category],
  );

  useEffect(() => {
    setItems([]);
    setHasMore(true);
    load(0, true);
  }, [load]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || loading || error) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && load(page + 1, false), {
      rootMargin: '600px 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loading, error, page, load]);

  const firstLoad = loading && items.length === 0;

  return (
    <section id="all-prompts" className="mx-auto max-w-[1280px] scroll-mt-16 px-4 md:px-6">
      {/* 주제 + 정렬 */}
      <h2 className="sr-only">프롬프트 목록</h2>
      <div className="flex flex-col gap-3 pb-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:pb-6">
      <CategoryTabs value={category} onChange={setCategory} />
      <div className="flex shrink-0 items-center justify-end">
        <SortMenu value={sort} onChange={setSort} />
      </div>
      </div>

      <div className="pt-2">
        {firstLoad ? (
          <>
            <SlowServerNotice active={firstLoad} />
            <PromptGridSkeleton count={8} />
          </>
        ) : error && items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-24 text-center">
            <p className="text-heading-s text-gr-100">프롬프트를 불러오지 못했어요</p>
            <p className="text-caption-lg-400 text-gr-200">잠시 뒤 다시 시도해 주세요.</p>
            <button
              type="button"
              onClick={() => load(0, true)}
              className="mt-2 h-10 rounded-md bg-primary px-5 text-caption-lg-500 text-white hover:opacity-90"
            >
              다시 시도
            </button>
          </div>
        ) : items.length === 0 ? (
          <p className="py-24 text-center text-body-400 text-gr-200">
            {category === ALL_CATEGORY
              ? '아직 등록된 프롬프트가 없어요'
              : `아직 ‘${CATEGORIES.find((c) => c.key === category)?.label}’ 프롬프트가 없어요`}
          </p>
        ) : (
          <div className={GRID}>
            {items.map((p) => (
              <PromptCard key={p.id} prompt={p} />
            ))}
            {loading && Array.from({ length: 4 }).map((_, i) => <PromptCardSkeleton key={`more-${i}`} />)}
          </div>
        )}

        {error && items.length > 0 && (
          <div className="py-8 text-center">
            <button type="button" onClick={() => load(page + 1, false)} className="text-caption-lg-500 text-gr-200 underline">
              더 불러오지 못했어요. 다시 시도
            </button>
          </div>
        )}
        <div ref={sentinel} className="h-px" />
      </div>
    </section>
  );
}
