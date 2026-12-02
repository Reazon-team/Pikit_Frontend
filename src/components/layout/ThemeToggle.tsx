'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

export type Theme = 'light' | 'dark';
export const THEME_KEY = 'pikit-theme';

// 밝은 화면 ↔ 어두운 화면 바꾸기. 고른 값은 이 브라우저에 기억한다(처음엔 어두운 화면).
// 새로고침 때 깜빡이지 않도록 layout.tsx 의 <head> 작은 스크립트가 먼저 적용한다.
export default function ThemeToggle({ onBrand }: { onBrand?: boolean }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* 저장 못 해도 화면은 바뀐다 */
    }
    setTheme(next);
  };

  const label = theme === 'light' ? '어두운 화면으로' : '밝은 화면으로';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full text-gr-100 transition-colors',
        onBrand ? 'hover:bg-black/5 dark:hover:bg-white/10' : 'hover:bg-bg-300',
      )}
    >
      {theme === null ? null : theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
    </button>
  );
}
