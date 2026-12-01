'use client';

import { useState } from 'react';
import { Bookmark, Check, Copy, Eye } from 'lucide-react';
import type { PromptListItem } from '@/types';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/uiStore';
import { usePatchedPrompt } from '@/stores/promptStore';
import { usePromptActions } from '@/hooks/usePromptActions';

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
    // 칼시 느낌: 그림자 대신 얇은 테두리로 나눈 납작한 카드. 카드 전체를 누르면 상세가 열린다.
    <article
      role="button"
      tabIndex={0}
      onClick={() => openDetail(prompt.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDetail(prompt.id);
        }
      }}
      aria-label={`${prompt.title} 자세히 보기`}
      className="group cursor-pointer overflow-hidden rounded-xl border border-line-100 bg-bg-100 outline-none transition-[border-color,box-shadow] duration-200 hover:border-gr-400 hover:shadow-[0_8px_24px_-8px_rgba(0,0,0,.18)] focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="relative aspect-[4/3] w-full bg-bg-300">
        <img
          src={prompt.afterImageUrl}
          alt={prompt.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* 오른쪽 아래 버튼 */}
        <div className="absolute bottom-2.5 right-2.5 flex gap-1.5">
          <CardIconButton
            label={prompt.isBookmarked ? '북마크 해제' : '북마크'}
            active={prompt.isBookmarked}
            onClick={handleBookmark}
          >
            <Bookmark size={16} fill={prompt.isBookmarked ? 'currentColor' : 'none'} />
          </CardIconButton>
          <CardIconButton label="프롬프트 복사" active={copied} onClick={handleCopy}>
            {copied ? <Check size={16} strokeWidth={2.5} /> : <Copy size={16} />}
          </CardIconButton>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-3 pt-2.5 md:px-3.5 md:pt-3">
        <h3 className="min-w-0 truncate text-caption-lg-500 font-semibold tracking-[-0.02em] text-gr-100 md:text-body-600">
          {prompt.title}
        </h3>
      </div>
      <PromptStats
        copyCount={prompt.copyCount}
        viewCount={prompt.viewCount}
        className="mt-1 px-3 pb-3 md:px-3.5"
      />
    </article>
  );
}

function CardIconButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full shadow-[0_2px_8px_rgba(0,0,0,.12)] backdrop-blur transition-all hover:scale-105 active:scale-95',
        active ? 'bg-primary text-white' : 'bg-white/90 text-gr-100 hover:bg-white',
      )}
    >
      {children}
    </button>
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
