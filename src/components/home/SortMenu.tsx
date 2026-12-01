'use client';

import { cn } from '@/lib/utils';

export type SortKey = 'popular' | 'latest';

const OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'popular', label: '인기순' },
  { key: 'latest', label: '최신순' },
];

// 정렬: 회색 바탕 안에서 고른 쪽만 흰 버튼. 높이는 주제 칩과 같은 36px.
export default function SortMenu({ value, onChange }: { value: SortKey; onChange: (v: SortKey) => void }) {
  return (
    <div role="tablist" aria-label="정렬" className="flex h-9 shrink-0 items-center rounded-full bg-bg-300 p-1">
      {OPTIONS.map((o) => (
        <button
          key={o.key}
          type="button"
          role="tab"
          aria-selected={value === o.key}
          onClick={() => onChange(o.key)}
          className={cn(
            'h-7 rounded-full px-3 text-caption-lg-500 transition-all',
            value === o.key
              ? 'bg-bg-100 text-gr-100 shadow-[0_1px_3px_rgba(0,0,0,.08)]'
              : 'text-gr-200 hover:text-gr-100',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
