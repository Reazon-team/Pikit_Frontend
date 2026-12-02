'use client';

import { CATEGORIES, type Category } from '@/lib/categories';
import Chip from '@/components/ui/Chip';

// 주제 선택 칩: 글자만. 고른 칩은 검정. 휴대폰에서는 옆으로 밀어서 본다.
export default function CategoryTabs({
  value,
  onChange,
  options = CATEGORIES,
}: {
  value: string;
  onChange: (key: string) => void;
  options?: Category[];
}) {
  return (
    <div
      role="tablist"
      aria-label="주제"
      className="-ml-4 flex min-w-0 flex-1 gap-1.5 overflow-x-auto pl-4 [scrollbar-width:none] md:-ml-6 md:pl-6 lg:ml-0 lg:pl-0 [&::-webkit-scrollbar]:hidden"
    >
      {options.map(({ key, label }) => {
        const active = value === key;
        return (
          <Chip key={key} role="tab" aria-selected={active} selected={active} onClick={() => onChange(key)}>
            {label}
          </Chip>
        );
      })}
    </div>
  );
}
