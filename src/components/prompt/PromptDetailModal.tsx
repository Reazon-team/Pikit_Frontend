'use client';

import { useEffect } from 'react';
import Modal from '@/components/common/Modal';
import PromptDetailView from './PromptDetailView';
import { useUIStore } from '@/stores/uiStore';

export default function PromptDetailModal() {
  const id = useUIStore((s) => s.detailPromptId);
  const close = useUIStore((s) => s.closeDetail);

  useEffect(() => {
    if (id == null) return;
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    w.gtag?.('event', 'prompt_click', { prompt_id: id });
  }, [id]);

  return (
    <Modal
      open={id != null}
      onClose={close}
      sheetOnMobile
      className="overflow-y-auto md:max-w-[960px] md:overflow-hidden"
      labelledBy="prompt-detail-title"
    >
      {id != null && <PromptDetailView key={id} id={id} inModal />}
    </Modal>
  );
}
