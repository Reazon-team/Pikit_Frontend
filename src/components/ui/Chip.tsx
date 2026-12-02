import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

// 고르기 칩 (DESIGN_SYSTEM.md 3.3): 주제·종류 거르기처럼 여러 개 중 하나를 고를 때.
// 36px, 완전히 둥근 모양. 고른 칩은 반전(진한 바탕 + 바탕색 글자).
export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export default function Chip({ selected, className, type = 'button', ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'flex h-9 shrink-0 items-center rounded-full border px-3.5 text-caption-lg-500 transition-colors',
        selected
          ? 'border-gr-100 bg-gr-100 text-bg-100'
          : 'border-line-100 bg-bg-100 text-gr-200 hover:border-gr-400 hover:text-gr-100',
        className,
      )}
      {...props}
    />
  );
}
