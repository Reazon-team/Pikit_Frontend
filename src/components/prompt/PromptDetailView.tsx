'use client';

import { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, ChevronDown, Copy } from 'lucide-react';
import { BeforeAfterSlider } from '@/components/ui/BeforeAfterSlider';
import PromptDetailSkeleton from '@/components/skeletons/PromptDetailSkeleton';
import { promptApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { PromptDetail } from '@/types';
import { usePatchedPrompt } from '@/stores/promptStore';
import { usePromptActions } from '@/hooks/usePromptActions';

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: PromptDetail };

export function usePromptDetail(id: number | null) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  useEffect(() => {
    if (id == null) return;
    let alive = true;
    setState({ status: 'loading' });
    promptApi
      .detail(id)
      .then((data) => alive && setState({ status: 'ready', data }))
      .catch(() => alive && setState({ status: 'error' }));
    return () => {
      alive = false;
    };
  }, [id]);
  return state;
}

interface Props {
  id: number;
  /** 모달 안에서 쓸 때: 제목 오른쪽에 ✕ 자리를 비워 둔다 */
  inModal?: boolean;
}

export default function PromptDetailView({ id, inModal }: Props) {
  const state = usePromptDetail(id);

  if (state.status === 'loading') return <PromptDetailSkeleton />;
  if (state.status === 'error')
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-2 p-8 text-center">
        <p className="text-heading-s text-gr-100">프롬프트를 불러오지 못했어요</p>
        <p className="text-caption-lg-400 text-gr-200">잠시 뒤 다시 시도해 주세요.</p>
      </div>
    );
  return <Loaded data={state.data} inModal={inModal} />;
}

function Loaded({ data, inModal }: { data: PromptDetail; inModal?: boolean }) {
  const prompt = usePatchedPrompt(data);
  const { copy, toggleBookmark } = usePromptActions();
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const text = prompt.promptText || prompt.description || '';

  useEffect(() => {
    const el = textRef.current;
    if (el) setOverflowing(el.scrollHeight > el.clientHeight + 4);
  }, [text]);

  const handleCopy = async () => {
    if (await copy(prompt.id, text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* 왼쪽: 전·후 비교 */}
      <div className="relative aspect-[4/5] w-full bg-bg-300 md:aspect-auto md:min-h-[560px]">
        <BeforeAfterSlider beforeImageUrl={prompt.beforeImageUrl} afterImageUrl={prompt.afterImageUrl} />
      </div>

      {/* 오른쪽: 제목 · 본문 · 버튼 */}
      <div className="flex min-h-0 flex-col md:max-h-[88vh]">
        <div className="flex-1 overflow-y-auto px-5 pt-5 md:px-7 md:pt-7">
          <h2 id="prompt-detail-title" className={cn('text-heading-md text-gr-100 md:text-heading-lg', inModal && 'pr-10')}>
            {prompt.title}
          </h2>

          <div className="mt-4 rounded-xl border border-line-100 bg-bg-200">
            <div className="flex items-center justify-between px-4 pt-3">
              <span className="text-caption-lg-500 text-gr-200">프롬프트</span>
            </div>
            <div
              ref={textRef}
              className={cn(
                'relative whitespace-pre-wrap break-words px-4 pb-4 pt-2 text-caption-lg-400 leading-[1.7] text-gr-100',
                !expanded && 'max-h-[calc(1.7em*13+24px)] overflow-hidden',
              )}
            >
              {text}
              {!expanded && overflowing && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-bg-200 to-transparent" />
              )}
            </div>
          </div>
          {(overflowing || expanded) && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-2 flex items-center gap-1 text-caption-lg-500 text-gr-200 hover:text-gr-100"
            >
              {expanded ? '접기' : '전체 보기'}
              <ChevronDown size={16} className={cn('transition-transform', expanded && 'rotate-180')} />
            </button>
          )}
        </div>

        <div className="flex gap-2 border-t border-line-100 bg-bg-100 px-5 py-4 md:px-7 md:py-5">
          <button
            type="button"
            onClick={() => toggleBookmark(prompt.id, prompt.isBookmarked, prompt.bookmarkCount)}
            aria-label={prompt.isBookmarked ? '북마크 해제' : '북마크'}
            aria-pressed={prompt.isBookmarked}
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-md border transition-colors',
              prompt.isBookmarked
                ? 'border-primary bg-primary-soft text-primary'
                : 'border-line-100 text-gr-200 hover:bg-bg-200 hover:text-gr-100',
            )}
          >
            <Bookmark size={20} fill={prompt.isBookmarked ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              'flex h-12 flex-1 items-center justify-center gap-2 rounded-md text-body-600 text-white transition-all active:scale-[.99]',
              copied ? 'bg-gr-100' : 'bg-primary hover:opacity-90',
            )}
          >
            {copied ? <Check size={18} strokeWidth={2.5} /> : <Copy size={18} />}
            {copied ? '복사됨' : '프롬프트 복사'}
          </button>
        </div>
      </div>
    </div>
  );
}
