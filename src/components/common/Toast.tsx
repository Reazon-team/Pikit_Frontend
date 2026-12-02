'use client';

import { ArrowUpRight, CircleAlert, CircleCheck } from 'lucide-react';
import { useToastStore } from '@/stores/toastStore';

// 화면 아래 가운데 알림. 복사 후에는 다음 할 일(ChatGPT 열기)과 한 줄 안내를 함께 보여 준다.
export default function Toast() {
  const { message, type, options, key, hide } = useToastStore();
  if (!message) return null;

  const isError = type === 'error';

  return (
    <div
      key={key}
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-[200] w-[calc(100%-32px)] max-w-[420px] animate-[toast-in_.2s_ease-out] md:bottom-8"
      style={{ transform: 'translateX(-50%)' }}
    >
      <div className="rounded-xl bg-ink px-4 py-3 text-white dark:border dark:border-line-100 dark:bg-bg-300 shadow-[0_8px_24px_rgba(0,0,0,.18)]">
        <div className="flex items-center gap-2.5">
          {isError ? (
            <CircleAlert size={18} className="shrink-0 text-[#ff8a80]" />
          ) : (
            <CircleCheck size={18} className="shrink-0 text-primary" />
          )}
          <p className="flex-1 text-caption-lg-500">{message}</p>
          {options.action && (
            <a
              href={options.action.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={hide}
              className="flex shrink-0 items-center gap-0.5 rounded-md bg-white/15 px-2.5 py-1.5 text-caption font-medium transition-colors hover:bg-white/25"
            >
              {options.action.label}
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
        {options.description && (
          <p className="mt-1 pl-[28px] text-caption text-white/65">{options.description}</p>
        )}
      </div>
    </div>
  );
}
