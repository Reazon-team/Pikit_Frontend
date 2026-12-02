'use client';

import type { InputHTMLAttributes } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// 목록 안에서 찾는 작은 입력창 (DESIGN_SYSTEM.md 3.5). 36px, 입력창이라 8px 둥글기.
// (헤더의 큰 검색은 통합 검색을 여는 버튼이라 따로)
export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchInput({ value, onChange, className, placeholder, ...props }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gr-300" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={props['aria-label'] ?? placeholder}
        className="h-9 w-full rounded-md border border-line-100 bg-bg-100 pl-9 pr-9 text-caption-lg-400 text-gr-100 outline-none transition-colors placeholder:text-gr-300 hover:border-gr-400 focus:border-gr-300"
        {...props}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="지우기"
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-gr-300 hover:text-gr-100"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
