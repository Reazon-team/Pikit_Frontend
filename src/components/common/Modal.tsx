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
        {/* 휴대폰 아래에서 올라오는 창: X 없이 맨 위 손잡이만. 닫기는 창 바깥(위쪽 어두운 곳) 누르기 */}
        {sheetOnMobile && (
          <div aria-hidden className="sticky top-0 z-20 flex h-5 items-start justify-center bg-bg-100 pt-2 md:hidden">
            <span className="h-1 w-10 rounded-full bg-gr-400" />
          </div>
        )}
        {showClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className={cn(
              'absolute right-3 top-3 z-10 h-9 w-9 items-center justify-center text-gr-200 transition-colors hover:text-gr-100',
              sheetOnMobile ? 'hidden md:flex' : 'flex',
            )}
          >
            <X size={20} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
