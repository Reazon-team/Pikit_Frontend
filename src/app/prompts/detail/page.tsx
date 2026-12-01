'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import PromptDetailView from '@/components/prompt/PromptDetailView';
import PromptDetailSkeleton from '@/components/skeletons/PromptDetailSkeleton';
import EmptyState, { primaryButtonClass } from '@/components/common/EmptyState';

// 공유 링크로 바로 들어왔을 때의 상세 페이지. 모달과 같은 내용을 카드 안에 보여 준다.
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
  return (
    <div className="mx-auto max-w-[1040px] px-0 pb-24 md:px-6 md:pt-10">
      <div className="overflow-hidden bg-bg-100 md:rounded-[20px] md:border md:border-line-100 md:shadow-[0_8px_30px_rgba(0,0,0,.06)]">
        {children}
      </div>
      <div className="mt-8 text-center">
        <Link href="/" className="text-caption-lg-500 text-gr-200 hover:text-gr-100">
          다른 프롬프트 둘러보기 →
        </Link>
      </div>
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
