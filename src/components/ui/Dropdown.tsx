'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DropdownOption<K extends string> {
  key: K;
  label: string;
}

// 고르기 상자: 칩과 같은 36px·완전히 둥근 모양. 바깥을 누르거나 Esc 로 닫힌다.
// highlighted: 기본값이 아닌 것을 골랐을 때 테두리를 진하게(지금 걸러 보는 중 표시).
export default function Dropdown<K extends string>({
  value,
  options,
  onChange,
  label,
  buttonLabel,
  highlighted,
  align = 'right',
}: {
  value: K;
  options: DropdownOption<K>[];
  onChange: (v: K) => void;
  label: string;
  buttonLabel?: string;
  highlighted?: boolean;
  align?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.key === value) ?? options[0];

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
        aria-label={`${label}: ${current.label}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex h-9 items-center gap-1 rounded-full border bg-bg-100 pl-3.5 pr-2.5 text-caption-lg-500 text-gr-100 transition-colors',
          highlighted ? 'border-gr-100' : open ? 'border-gr-300' : 'border-line-100 hover:border-gr-400',
        )}
      >
        {buttonLabel ?? current.label}
        <ChevronDown size={16} className={cn('text-gr-300 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className={cn(
            'absolute top-full z-20 mt-1.5 min-w-[140px] animate-[fade-in_.12s_ease-out] overflow-hidden rounded-xl border border-line-100 bg-bg-100 p-1 shadow-[0_8px_24px_-8px_rgba(0,0,0,.18)]',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {options.map((o) => (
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
                  'flex h-9 w-full items-center whitespace-nowrap rounded-lg px-3 text-caption-lg-500 transition-colors hover:bg-bg-300',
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
