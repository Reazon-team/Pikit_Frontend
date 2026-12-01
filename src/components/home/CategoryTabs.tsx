'use client';

import { CATEGORIES } from '@/lib/categories';
import { cn } from '@/lib/utils';

// 주제 선택 칩: 작은 아이콘 + 글자. 고른 칩은 검정. 휴대폰에서는 옆으로 밀어서 본다.
export default function CategoryTabs({ value, onChange }: { value: string; onChange: (key: string) => void }) {
  return (
    <div
      role="tablist"
      aria-label="주제"
      className="-mx-4 flex min-w-0 gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-6 md:px-6 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {CATEGORIES.map(({ key, label, icon: Icon }) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={cn(
              'flex h-9 shrink-0 items-center gap-1 rounded-full border px-3 text-caption-lg-500 transition-colors',
              active
                ? 'border-gr-100 bg-gr-100 text-white'
                : 'border-line-100 bg-bg-100 text-gr-200 hover:border-gr-400 hover:text-gr-100',
            )}
          >
            <Icon size={16} strokeWidth={2} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
