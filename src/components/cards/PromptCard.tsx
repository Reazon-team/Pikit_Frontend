'use client';

import { useState } from 'react';
import { Bookmark, Check, Copy, Eye, FileText } from 'lucide-react';
import type { PromptListItem } from '@/types';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/uiStore';
import { usePatchedPrompt } from '@/stores/promptStore';
import { usePromptActions } from '@/hooks/usePromptActions';
import IconButton from '@/components/ui/IconButton';

interface PromptCardProps {
  prompt: PromptListItem;
  /** 북마크 페이지에서 해제 즉시 카드를 빼기 위해 */
  onBookmarkChange?: (id: number, on: boolean) => void;
}

export function formatCount(n: number) {
  return n.toLocaleString('ko-KR');
}

export default function PromptCard({ prompt: raw, onBookmarkChange }: PromptCardProps) {
  const prompt = usePatchedPrompt(raw);
  const openDetail = useUIStore((s) => s.openDetail);
  const { copy, toggleBookmark } = usePromptActions();
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (await copy(prompt.id)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleBookmark = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const on = await toggleBookmark(prompt.id, prompt.isBookmarked, prompt.bookmarkCount);
    if (on !== null) onBookmarkChange?.(prompt.id, on);
  };

  return (
    // 예전 카드 모양: 테두리 없이 둥근 사진 + 제목 + 숫자. 저장·복사는 사진 오른쪽 아래 동그란 버튼.
    <article className="group min-w-0">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-bg-300 transition-shadow duration-200 hover:shadow-[0_10px_28px_-8px_rgba(0,0,0,.28)]">
        <button
          type="button"
          onClick={() => openDetail(prompt.id)}
          aria-label={`${prompt.title} 자세히 보기`}
          className="absolute inset-0 block outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
        >
          {prompt.type === 'text' && prompt.afterImageUrl ? (
          // 텍스트 프롬프트 + 카드 이미지: 사진 위 왼쪽에 「텍스트」 표시
          <>
            <img src={prompt.afterImageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
            <span className="pointer-events-none absolute left-2.5 top-2.5 flex h-6 items-center gap-1 rounded-full bg-black/55 px-2 text-caption font-medium text-white backdrop-blur">
              <FileText size={12} aria-hidden />
              텍스트
            </span>
          </>
        ) : prompt.type === 'text' ? (
          // 텍스트 프롬프트인데 이미지가 없을 때: 본문 앞부분을 종이처럼
          <div className="absolute inset-0 flex flex-col rounded-xl border border-line-100 bg-bg-200 p-4 text-left md:p-5">
            <span className="flex items-center gap-1 text-caption font-medium text-primary">
              <FileText size={13} aria-hidden />
              텍스트
            </span>
            <p className="mt-2 line-clamp-3 whitespace-pre-line md:line-clamp-5 break-keep text-caption-lg-400 leading-[1.6] text-gr-200">
              {prompt.description}
            </p>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 rounded-b-xl bg-gradient-to-t from-bg-200 to-transparent" />
          </div>
        ) : (
          <img src={prompt.afterImageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
        </button>
        <div className="absolute bottom-2.5 right-2.5 flex gap-1.5">
          <IconButton
            variant="float"
            label={prompt.isBookmarked ? '북마크 해제' : '북마크'}
            active={prompt.isBookmarked}
            onClick={handleBookmark}
          >
            <Bookmark size={16} fill={prompt.isBookmarked ? 'currentColor' : 'none'} />
          </IconButton>
          <IconButton variant="float" label="프롬프트 복사" active={copied} onClick={handleCopy}>
            {copied ? <Check size={16} strokeWidth={2.5} /> : <Copy size={16} />}
          </IconButton>
        </div>
      </div>

      <h3
        onClick={() => openDetail(prompt.id)}
        className="mt-3 cursor-pointer truncate text-body-600 tracking-[-0.02em] text-gr-100 md:text-heading-s"
      >
        {prompt.title}
      </h3>
      <PromptStats copyCount={prompt.copyCount} viewCount={prompt.viewCount} className="mt-1.5" />
    </article>
  );
}


// 본 사람 수 · 복사 수를 아이콘 + 숫자로
export function PromptStats({
  copyCount,
  viewCount,
  className,
}: {
  copyCount: number;
  viewCount?: number;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center gap-3 text-caption-lg-400 tabular-nums text-gr-300', className)}>
      {viewCount !== undefined && (
        <span className="flex items-center gap-1" title="본 사람">
          <Eye size={15} aria-hidden />
          <span className="sr-only">본 사람</span>
          {formatCount(viewCount)}
        </span>
      )}
      <span className="flex items-center gap-1" title="복사">
        <Copy size={14} aria-hidden />
        <span className="sr-only">복사</span>
        {formatCount(copyCount)}
      </span>
    </div>
  );
}
