'use client';

import Modal from './Modal';
import { cn } from '@/lib/utils';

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
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-md bg-bg-300 text-body-500 text-gr-100 transition-colors hover:bg-gr-500"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              'h-12 rounded-md text-body-500 text-white transition-opacity hover:opacity-90 disabled:opacity-50',
              danger ? 'bg-danger' : 'bg-primary',
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
