'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SortKey = 'popular' | 'latest';

const OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'popular', label: '인기순' },
  { key: 'latest', label: '최신순' },
];

// 정렬 드롭박스: 주제 칩과 같은 높이(36px)·테두리. 바깥을 누르거나 Esc 로 닫힌다.
export default function SortMenu({ value, onChange }: { value: SortKey; onChange: (v: SortKey) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = OPTIONS.find((o) => o.key === value) ?? OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`정렬: ${current.label}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex h-9 items-center gap-1 rounded-full border bg-bg-100 pl-3.5 pr-2.5 text-caption-lg-500 text-gr-100 transition-colors',
          open ? 'border-gr-300' : 'border-line-100 hover:border-gr-400',
        )}
      >
        {current.label}
        <ChevronDown size={16} className={cn('text-gr-300 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="정렬"
          className="absolute right-0 top-full z-20 mt-1.5 min-w-[120px] animate-[fade-in_.12s_ease-out] overflow-hidden rounded-xl border border-line-100 bg-bg-100 p-1 shadow-[0_8px_24px_-8px_rgba(0,0,0,.18)]"
        >
          {OPTIONS.map((o) => (
            <li key={o.key}>
              <button
                type="button"
                role="option"
                aria-selected={value === o.key}
                onClick={() => {
                  onChange(o.key);
                  setOpen(false);
                }}
                className={cn(
                  'flex h-9 w-full items-center justify-between gap-3 rounded-lg px-3 text-caption-lg-500 transition-colors hover:bg-bg-300',
                  value === o.key ? 'font-semibold text-gr-100' : 'text-gr-300',
                )}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
