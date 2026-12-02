'use client';

import Modal from './Modal';
import Button from '@/components/ui/Button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  danger,
  loading,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  // 창 규칙(디자인 시스템): 제목은 왼쪽 정렬 heading-md, 설명은 body-400 회색,
  // 아래는 선 없이 「취소」(테두리) / 확인(주황, 삭제는 빨강) 같은 너비 48px
  return (
    <Modal open={open} onClose={onCancel} className="flex max-w-[400px] flex-col" showClose={false} zIndex={120} labelledBy="confirm-title">
      <div className="px-6 pt-6">
        <h2 id="confirm-title" className="text-heading-md text-gr-100">
          {title}
        </h2>
        {description && <p className="mt-2 break-keep text-body-400 leading-[1.6] text-gr-200">{description}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2 px-6 pb-6 pt-6">
        <Button variant="secondary" size="lg" onClick={onCancel}>
          취소
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} size="lg" onClick={onConfirm} disabled={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
