'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PromptListItem, PromptSort } from '@/types';
import { promptApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import PromptCard from '@/components/cards/PromptCard';
import PromptCardSkeleton, { PromptGridSkeleton } from '@/components/skeletons/PromptCardSkeleton';
import SlowServerNotice from '@/components/common/SlowServerNotice';
import MultiDropdown from '@/components/ui/MultiDropdown';
import SortMenu from './SortMenu';
import { useCategories } from '@/stores/categoryStore';

const PAGE_SIZE = 16;
const GRID = 'grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-10';

// 전체 프롬프트 (기획서 7.2): 제목 + 정렬만. 스크롤하면 자동으로 더 불러온다.
// showCategories=false: 홈에서는 이미지·텍스트가 섞여 나오므로 주제 칩을 숨긴다 (정렬만)
// kindType: 'image' / 'text' 면 그 종류만, 없으면(홈) 둘 다
export default function AllPromptsSection({
  showCategories = true,
  kindType,
}: {
  showCategories?: boolean;
  kindType?: 'image' | 'text';
}) {
  const [sort, setSort] = useState<Extract<PromptSort, 'popular' | 'latest'>>('popular');
  const topicOptions = useCategories(kindType === 'text' ? 'text' : 'image');
  // 주제 여러 개 고르기. 비어 있으면 전체
  const [categories, setCategories] = useState<string[]>([]);
  const category = categories.join(',');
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
        const res = await promptApi.list({ sort, category: category || undefined, type: kindType, page: nextPage, size: PAGE_SIZE });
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
    [sort, category, kindType],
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
      {/* 왼쪽 제목, 오른쪽 고르기 상자(카테고리·정렬) */}
      <div className="flex items-center justify-between gap-3 pb-4 lg:pb-6">
        <h2 className="truncate text-heading-md text-gr-100 md:text-heading-lg">
          {kindType === 'image' ? '이미지 프롬프트' : kindType === 'text' ? '텍스트 프롬프트' : '전체 프롬프트'}
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          {showCategories && (
            <MultiDropdown
              label="카테고리"
              values={categories}
              options={topicOptions}
              onChange={setCategories}
            />
          )}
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
            아직 프롬프트가 없어요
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
