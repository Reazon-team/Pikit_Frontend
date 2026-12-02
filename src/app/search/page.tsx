'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { promptApi } from '@/lib/api';
import PromptCard from '@/components/cards/PromptCard';
import { PromptGridSkeleton } from '@/components/skeletons/PromptCardSkeleton';
import EmptyState from '@/components/common/EmptyState';
import { useUIStore } from '@/stores/uiStore';
import type { PromptListItem } from '@/types';

// 검색 결과 페이지 (예전 주소 /search?q= 유지용). 평소에는 헤더의 통합 검색을 쓴다.
function SearchContent() {
  const q = useSearchParams().get('q')?.trim() ?? '';
  const openSearch = useUIStore((s) => s.openSearch);
  const [items, setItems] = useState<PromptListItem[] | null>(null);

  useEffect(() => {
    if (!q) return;
    setItems(null);
    promptApi
      .search(q, 0, 48)
      .then((r) => setItems(r.content))
      .catch(() => setItems([]));
  }, [q]);

  if (!q)
    return (
      <EmptyState
        icon={<Search size={24} />}
        title="검색어를 입력해 주세요"
        action={
          <button type="button" onClick={openSearch} className="h-11 rounded-md bg-primary px-5 text-caption-lg-500 text-white">
            검색하기
          </button>
        }
      />
    );

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-8 md:px-6 md:pt-12">
      <h1 className="mb-6 text-heading-md text-gr-100 md:mb-8 md:text-heading-lg">
        <span className="text-primary">“{q}”</span> 검색 결과
        {items && <span className="ml-2 text-body-400 text-gr-300">{items.length}개</span>}
      </h1>
      {items === null ? (
        <PromptGridSkeleton />
      ) : items.length === 0 ? (
        <EmptyState title={`“${q}”에 대한 결과가 없어요`} description="다른 단어로 찾아보세요." />
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-10">
          {items.map((p) => (
            <PromptCard key={p.id} prompt={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchContent />
    </Suspense>
  );
}
