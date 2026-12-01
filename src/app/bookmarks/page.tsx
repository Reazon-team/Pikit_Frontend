'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark } from 'lucide-react';
import PromptCard from '@/components/cards/PromptCard';
import { PromptGridSkeleton } from '@/components/skeletons/PromptCardSkeleton';
import EmptyState, { primaryButtonClass } from '@/components/common/EmptyState';
import { promptApi } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useMounted } from '@/hooks/useMounted';
import type { PromptListItem } from '@/types';

// 북마크 페이지 (기획서 10장)
export default function BookmarksPage() {
  const mounted = useMounted();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openLoginModal = useUIStore((s) => s.openLoginModal);
  const [items, setItems] = useState<PromptListItem[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!mounted || !isAuthenticated) return;
    promptApi
      .getMyBookmarks(0, 100)
      .then((r) => setItems(r.content))
      .catch(() => setError(true));
  }, [mounted, isAuthenticated]);

  // 해제하면 카드가 바로 사라진다
  const onBookmarkChange = (id: number, on: boolean) => {
    if (!on) setItems((prev) => prev?.filter((p) => p.id !== id) ?? prev);
  };

  if (!mounted) return <Shell><PromptGridSkeleton /></Shell>;

  if (!isAuthenticated)
    return (
      <EmptyState
        icon={<Bookmark size={24} />}
        title="로그인하면 북마크한 프롬프트를 볼 수 있어요"
        action={
          <button type="button" onClick={() => openLoginModal()} className={primaryButtonClass}>
            로그인
          </button>
        }
      />
    );

  return (
    <Shell count={items?.length}>
      {error ? (
        <EmptyState title="북마크를 불러오지 못했어요" description="잠시 뒤 다시 시도해 주세요." />
      ) : items === null ? (
        <PromptGridSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bookmark size={24} />}
          title="아직 북마크한 프롬프트가 없어요"
          action={
            <Link href="/" className={primaryButtonClass}>
              프롬프트 둘러보기
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {items.map((p) => (
            <PromptCard key={p.id} prompt={p} onBookmarkChange={onBookmarkChange} />
          ))}
        </div>
      )}
    </Shell>
  );
}

function Shell({ count, children }: { count?: number; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-8 md:px-6 md:pt-12">
      <h1 className="mb-6 text-heading-md text-gr-100 md:mb-8 md:text-heading-lg">
        북마크{count !== undefined && <span className="ml-1.5 text-primary">{count}</span>}
        {count !== undefined && <span className="font-normal">개</span>}
      </h1>
      {children}
    </div>
  );
}
