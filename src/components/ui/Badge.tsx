import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// 작은 표시 (DESIGN_SYSTEM.md 3.4): 누를 수 없는 상태·종류 표시. 24px, 완전히 둥근 모양.
// tone: neutral(회색, 기본) / primary(주황, 강조할 때만)
export default function Badge({
  tone = 'neutral',
  icon,
  children,
  className,
}: {
  tone?: 'neutral' | 'primary';
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-caption font-medium',
        tone === 'primary' ? 'bg-primary-soft text-primary' : 'bg-bg-300 text-gr-200',
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
