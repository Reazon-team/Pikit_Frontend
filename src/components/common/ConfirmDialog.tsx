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
  return (
    <Modal open={open} onClose={onCancel} className="max-w-[360px]" showClose={false} zIndex={120}>
      <div className="p-6 text-center">
        <p className="text-heading-s text-gr-100">{title}</p>
        {description && <p className="mt-2 text-caption-lg-400 text-gr-200">{description}</p>}
        <div className="mt-6 grid grid-cols-2 gap-2">
          <Button variant="secondary" size="lg" onClick={onCancel}>
            취소
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} size="lg" onClick={onConfirm} disabled={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
