import { create } from 'zustand';

export interface ToastOptions {
  description?: string;
  action?: { label: string; href: string };
  duration?: number;
}

interface ToastState {
  message: string | null;
  type: 'success' | 'error';
  options: ToastOptions;
  key: number;
  show: (message: string, type?: 'success' | 'error', options?: ToastOptions) => void;
  hide: () => void;
}

let timer: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  type: 'success',
  options: {},
  key: 0,
  show: (message, type = 'success', options = {}) => {
    // 이전 알림의 타이머가 새 알림을 일찍 닫지 않도록 매번 새로 건다.
    if (timer) clearTimeout(timer);
    set((s) => ({ message, type, options, key: s.key + 1 }));
    timer = setTimeout(() => set({ message: null }), options.duration ?? 2200);
  },
  hide: () => {
    if (timer) clearTimeout(timer);
    set({ message: null });
  },
}));
