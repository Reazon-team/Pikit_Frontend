'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

// 여러 개 고르는 상자. 모양은 Dropdown 과 같고, 목록에 네모 체크가 붙는다.
// 아무것도 안 고르면 "전체". 「전체」를 누르면 모두 해제. 고르는 동안 목록은 열려 있다.
export default function MultiDropdown<K extends string>({
  values,
  options,
  onChange,
  label,
  allLabel = '전체',
}: {
  values: K[];
  options: { key: K; label: string }[];
  onChange: (v: K[]) => void;
  label: string;
  allLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  const picked = options.filter((o) => values.includes(o.key));
  const buttonText = picked.length === 0 ? label : picked.length === 1 ? picked[0].label : `${picked[0].label} 외 ${picked.length - 1}`;
  const toggle = (k: K) => onChange(values.includes(k) ? values.filter((v) => v !== k) : [...values, k]);

  const row = (checked: boolean, text: string, onClick: () => void, key: string) => (
    <li key={key}>
      <button
        type="button"
        role="option"
        aria-selected={checked}
        onClick={onClick}
        className={cn(
          'flex h-9 w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-caption-lg-500 transition-colors hover:bg-bg-300',
          checked ? 'font-semibold text-gr-100' : 'text-gr-300',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
            checked ? 'border-gr-100 bg-gr-100 text-bg-100' : 'border-gr-400',
          )}
        >
          {checked && <Check size={12} strokeWidth={3} />}
        </span>
        {text}
      </button>
    </li>
  );

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${picked.length ? picked.map((p) => p.label).join(', ') : allLabel}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex h-9 items-center gap-1 rounded-full border bg-bg-100 pl-3.5 pr-2.5 text-caption-lg-500 text-gr-100 transition-colors',
          picked.length ? 'border-gr-100' : open ? 'border-gr-300' : 'border-line-100 hover:border-gr-400',
        )}
      >
        {buttonText}
        <ChevronDown size={16} className={cn('text-gr-300 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-multiselectable
          aria-label={label}
          className="absolute right-0 top-full z-20 mt-1.5 min-w-[160px] animate-[fade-in_.12s_ease-out] overflow-hidden rounded-xl border border-line-100 bg-bg-100 p-1 shadow-[0_8px_24px_-8px_rgba(0,0,0,.18)]"
        >
          {row(values.length === 0, allLabel, () => onChange([]), '__all')}
          {options.map((o) => row(values.includes(o.key), o.label, () => toggle(o.key), o.key))}
        </ul>
      )}
    </div>
  );
}
