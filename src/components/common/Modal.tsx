'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

// 열린 모달 수를 세어서, 모달이 겹쳐도 마지막 것이 닫힐 때 스크롤을 되살린다.
let openCount = 0;

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    openCount += 1;
    document.body.style.overflow = 'hidden';
    return () => {
      openCount -= 1;
      if (openCount === 0) document.body.style.overflow = '';
    };
  }, [active]);
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** 패널 너비 등 */
  className?: string;
  /** 휴대폰에서 화면 아래에서 올라오는 시트로 보여 준다 */
  sheetOnMobile?: boolean;
  /** 오른쪽 위 ✕ 버튼 */
  showClose?: boolean;
  zIndex?: number;
  labelledBy?: string;
}

export default function Modal({
  open,
  onClose,
  children,
  className,
  sheetOnMobile = false,
  showClose = true,
  zIndex = 100,
  labelledBy,
}: ModalProps) {
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 flex justify-center bg-black/45 backdrop-blur-[2px] animate-[fade-in_.15s_ease-out]',
        sheetOnMobile ? 'items-end md:items-center md:p-6' : 'items-center p-4',
      )}
      style={{ zIndex }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cn(
          'relative w-full overflow-hidden bg-bg-100 shadow-2xl',
          sheetOnMobile
            ? 'max-h-[92dvh] rounded-t-[20px] animate-[sheet-up_.22s_ease-out] md:max-h-[88vh] md:rounded-[20px] md:animate-[pop-in_.18s_ease-out]'
            : 'max-h-[90dvh] rounded-[20px] animate-[pop-in_.18s_ease-out]',
          className,
        )}
      >
        {showClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gr-200 shadow-[0_1px_4px_rgba(0,0,0,.08)] backdrop-blur transition-colors hover:bg-bg-300 hover:text-gr-100"
          >
            <X size={20} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
