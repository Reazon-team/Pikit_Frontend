'use client';

import { useCallback } from 'react';
import { promptApi } from '@/lib/api';
import { decodeEntities } from '@/lib/utils';
import { CHATGPT_URL } from '@/lib/config';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useToastStore } from '@/stores/toastStore';
import { usePromptPatchStore } from '@/stores/promptStore';

function track(event: string, params: Record<string, unknown>) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.('event', event, params);
}

// 클립보드에 쓰기. 본문을 서버에서 받아와야 할 때도 사파리에서 막히지 않도록
// "누른 순간"에 ClipboardItem 을 먼저 만들고, 내용은 나중에 채운다.
async function writeClipboard(text: string | Promise<string>) {
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    const blob = Promise.resolve(text).then((t) => new Blob([t], { type: 'text/plain' }));
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
    return;
  }
  await navigator.clipboard.writeText(await text);
}

export function usePromptActions() {
  const showToast = useToastStore((s) => s.show);
  const patch = usePromptPatchStore((s) => s.patch);
  const openLoginModal = useUIStore((s) => s.openLoginModal);

  // promptText 를 이미 알면 넘기고, 모르면(카드) 서버에서 받아온다.
  const copy = useCallback(
    async (id: number, promptText?: string): Promise<boolean> => {
      try {
        const text = promptText ?? promptApi.detail(id).then((d) => decodeEntities(d.promptText || d.description || ''));
        await writeClipboard(text);
      } catch {
        showToast('복사하지 못했어요. 다시 시도해 주세요.', 'error');
        return false;
      }
      showToast('프롬프트를 복사했어요', 'success', {
        description: 'ChatGPT에서 내 사진 1장을 올리고, 붙여 넣은 뒤 보내세요.',
        action: { label: 'ChatGPT 열기', href: CHATGPT_URL },
        duration: 4500,
      });
      track('prompt_copy', { prompt_id: id });
      promptApi
        .incrementCopy(id)
        .then((r) => patch(id, { copyCount: r.copyCount }))
        .catch(() => {});
      return true;
    },
    [patch, showToast],
  );

  const toggleBookmark = useCallback(
    // 바뀐 뒤 상태를 돌려준다. 로그인 전이거나 실패하면 null.
    async (id: number, current: boolean, currentCount: number): Promise<boolean | null> => {
      if (!useAuthStore.getState().isAuthenticated) {
        openLoginModal();
        return null;
      }
      const next = !current;
      patch(id, { isBookmarked: next, bookmarkCount: currentCount + (next ? 1 : -1) });
      try {
        const r = await promptApi.toggleBookmark(id);
        const on = r.bookmarked ?? next;
        patch(id, { isBookmarked: on, bookmarkCount: r.count });
        showToast(on ? '북마크에 저장했어요' : '북마크를 해제했어요');
        track('prompt_bookmark', { prompt_id: id, on });
        return on;
      } catch {
        patch(id, { isBookmarked: current, bookmarkCount: currentCount });
        showToast('북마크를 처리하지 못했어요.', 'error');
        return null;
      }
    },
    [openLoginModal, patch, showToast],
  );

  return { copy, toggleBookmark };
}
