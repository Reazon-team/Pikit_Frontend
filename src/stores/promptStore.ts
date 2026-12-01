import { create } from 'zustand';
import type { PromptListItem } from '@/types';

// 상세 모달에서 복사·북마크하면 캐러셀·목록·북마크 페이지의 같은 카드에도 바로 반영되도록
// 바뀐 값만 따로 모아 둔다.
type Patch = Partial<Pick<PromptListItem, 'copyCount' | 'bookmarkCount' | 'isBookmarked'>>;

interface PromptPatchState {
  patches: Record<number, Patch>;
  patch: (id: number, value: Patch) => void;
}

export const usePromptPatchStore = create<PromptPatchState>((set) => ({
  patches: {},
  patch: (id, value) =>
    set((s) => ({ patches: { ...s.patches, [id]: { ...s.patches[id], ...value } } })),
}));

export function usePatchedPrompt<T extends PromptListItem>(prompt: T): T {
  const p = usePromptPatchStore((s) => s.patches[prompt.id]);
  return p ? { ...prompt, ...p } : prompt;
}
