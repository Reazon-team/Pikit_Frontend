import { create } from 'zustand';

export type AuthView = 'login' | 'signup';
export type PromptKind = 'home' | 'image' | 'text';

interface UIState {
  // 로그인 / 회원가입 모달 (같은 모달 안에서 화면만 바뀐다)
  isLoginModalOpen: boolean;
  authView: AuthView;
  openLoginModal: (view?: AuthView) => void;
  setAuthView: (view: AuthView) => void;
  closeLoginModal: () => void;

  // 프롬프트 상세 모달
  detailPromptId: number | null;
  openDetail: (id: number) => void;
  closeDetail: () => void;

  // 헤더 왼쪽 홈 / 이미지 / 텍스트 선택
  promptKind: PromptKind;
  setPromptKind: (kind: PromptKind) => void;

  // 통합 검색
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isLoginModalOpen: false,
  authView: 'login',
  openLoginModal: (view = 'login') => set({ isLoginModalOpen: true, authView: view }),
  setAuthView: (view) => set({ authView: view }),
  closeLoginModal: () => set({ isLoginModalOpen: false }),

  detailPromptId: null,
  openDetail: (id) => set({ detailPromptId: id, isSearchOpen: false }),
  closeDetail: () => set({ detailPromptId: null }),

  promptKind: 'home',
  setPromptKind: (kind) => set({ promptKind: kind }),

  isSearchOpen: false,
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),
}));
