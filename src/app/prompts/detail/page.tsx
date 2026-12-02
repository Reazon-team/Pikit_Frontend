'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import PromptDetailView from '@/components/prompt/PromptDetailView';
import PromptDetailSkeleton from '@/components/skeletons/PromptDetailSkeleton';
import EmptyState, { primaryButtonClass } from '@/components/common/EmptyState';

// 프롬프트 상세 페이지. 카드·검색·메인에서 누르면 여기로 온다. 위에 「뒤로」.
function Content() {
  const id = Number(useSearchParams().get('id'));
  if (!id)
    return (
      <EmptyState
        title="프롬프트를 찾을 수 없어요"
        action={
          <Link href="/" className={primaryButtonClass}>
            메인으로
          </Link>
        }
      />
    );
  return (
    <Frame>
      <PromptDetailView id={id} />
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const back = () => (window.history.length > 1 ? router.back() : router.push('/'));
  return (
    <div className="mx-auto max-w-[1120px] pb-24 md:px-6">
      <div className="px-2 py-2 md:px-0 md:py-4">
        <button
          type="button"
          onClick={back}
          className="flex h-9 items-center gap-1 rounded-full pl-1.5 pr-3 text-caption-lg-500 text-gr-200 transition-colors hover:bg-bg-300 hover:text-gr-100"
        >
          <ChevronLeft size={18} />
          뒤로
        </button>
      </div>
      <div className="overflow-hidden bg-bg-100 md:rounded-2xl md:border md:border-line-100">{children}</div>
    </div>
  );
}

export default function PromptDetailPage() {
  return (
    <Suspense
      fallback={
        <Frame>
          <PromptDetailSkeleton />
        </Frame>
      }
    >
      <Content />
    </Suspense>
  );
}
