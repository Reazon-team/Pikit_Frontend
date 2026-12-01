'use client';

import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import Modal from '@/components/common/Modal';
import TextField from '@/components/ui/TextField';
import Switch from '@/components/ui/Switch';
import { adminApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useToastStore } from '@/stores/toastStore';
import type { PromptAdminItem } from '@/types';
import { ALL_CATEGORY, CATEGORIES } from '@/lib/categories';

interface PromptFormModalProps {
  mode: 'create' | 'edit';
  initialData?: PromptAdminItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

const MAX_SIZE = 2.5 * 1024 * 1024; // 서버 업로드 한도 2.5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

type Errors = Partial<Record<'title' | 'category' | 'images' | 'promptText', string>>;

// 프롬프트 등록·수정 (기획서 13.2)
export default function PromptFormModal({ mode, initialData, onClose, onSuccess }: PromptFormModalProps) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [beforeImageUrl, setBefore] = useState(initialData?.beforeImageUrl ?? '');
  const [afterImageUrl, setAfter] = useState(initialData?.afterImageUrl ?? '');
  const [promptText, setPromptText] = useState(initialData?.promptText ?? '');
  const [visible, setVisible] = useState(initialData?.visible ?? true);
  const [category, setCategory] = useState(initialData?.category ?? '');
  const [uploading, setUploading] = useState<{ before: boolean; after: boolean }>({ before: false, after: false });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const showToast = useToastStore((s) => s.show);

  const upload = async (file: File, target: 'before' | 'after') => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      showToast('이미지 파일만 올릴 수 있어요. (jpg, png, webp, gif)', 'error');
      return;
    }
    if (file.size > MAX_SIZE) {
      showToast('이미지 한 장은 2.5MB까지 올릴 수 있어요.', 'error');
      return;
    }
    setUploading((u) => ({ ...u, [target]: true }));
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { url } = await adminApi.uploadImage(formData);
      (target === 'before' ? setBefore : setAfter)(url);
      setErrors((e) => ({ ...e, images: undefined }));
    } catch {
      showToast('이미지를 올리지 못했어요.', 'error');
    } finally {
      setUploading((u) => ({ ...u, [target]: false }));
    }
  };

  const submit = async () => {
    const next: Errors = {};
    if (!title.trim()) next.title = '제목을 입력해주세요.';
    if (!category) next.category = '주제를 골라주세요.';
    if (!beforeImageUrl || !afterImageUrl) next.images = '전 이미지와 후 이미지를 모두 올려주세요.';
    if (!promptText.trim()) next.promptText = '프롬프트를 입력해주세요.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const payload = { title: title.trim(), category, beforeImageUrl, afterImageUrl, promptText, visible };
      if (mode === 'create') await adminApi.createPrompt(payload);
      else await adminApi.updatePrompt(initialData!.id, payload);
      showToast(mode === 'create' ? '프롬프트를 등록했어요' : '프롬프트를 수정했어요');
      onSuccess();
      onClose();
    } catch {
      showToast('저장하지 못했어요.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open onClose={onClose} className="flex max-w-[560px] flex-col" labelledBy="prompt-form-title">
      <div className="px-6 pb-2 pt-6">
        <h2 id="prompt-form-title" className="text-heading-md text-gr-100">
          {mode === 'create' ? '프롬프트 등록' : '프롬프트 수정'}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-4 pt-3">
        <div className="flex flex-col gap-5">
          <TextField
            label="프롬프트 제목"
            placeholder="예: 지브리풍 가족사진"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setErrors((x) => ({ ...x, title: undefined }));
            }}
            error={errors.title}
          />

          <div>
            <p className="mb-1.5 text-caption-lg-500 text-gr-100">주제</p>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.filter((c) => c.key !== ALL_CATEGORY).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={category === key}
                  onClick={() => {
                    setCategory(key);
                    setErrors((x) => ({ ...x, category: undefined }));
                  }}
                  className={cn(
                    'flex h-9 items-center gap-1.5 rounded-full border px-3 text-caption-lg-500 transition-colors',
                    category === key
                      ? 'border-primary bg-primary-soft text-primary'
                      : 'border-line-100 text-gr-200 hover:bg-bg-200 hover:text-gr-100',
                  )}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
            {errors.category && <p className="mt-1.5 text-caption-lg-400 text-danger">{errors.category}</p>}
          </div>

          <div>
            <p className="mb-1.5 text-caption-lg-500 text-gr-100">이미지</p>
            <div className="grid grid-cols-2 gap-3">
              <ImageDrop label="전 이미지" url={beforeImageUrl} uploading={uploading.before} invalid={!!errors.images && !beforeImageUrl}
                onFile={(f) => upload(f, 'before')} onClear={() => setBefore('')} />
              <ImageDrop label="후 이미지" url={afterImageUrl} uploading={uploading.after} invalid={!!errors.images && !afterImageUrl}
                onFile={(f) => upload(f, 'after')} onClear={() => setAfter('')} />
            </div>
            {errors.images ? (
              <p className="mt-1.5 text-caption-lg-400 text-danger">{errors.images}</p>
            ) : (
              <p className="mt-1.5 text-caption-lg-400 text-gr-300">끌어 놓거나 눌러서 올리세요. 한 장 2.5MB까지, 세로 3:4 권장</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="prompt-text" className="text-caption-lg-500 text-gr-100">프롬프트</label>
            <textarea
              id="prompt-text"
              value={promptText}
              onChange={(e) => {
                setPromptText(e.target.value);
                setErrors((x) => ({ ...x, promptText: undefined }));
              }}
              placeholder="복사될 프롬프트 본문을 입력하세요."
              rows={7}
              aria-invalid={!!errors.promptText}
              className={cn(
                'w-full resize-y rounded-md border bg-bg-100 px-4 py-3 text-caption-lg-400 leading-[1.7] text-gr-100 outline-none placeholder:text-gr-300',
                errors.promptText ? 'border-danger' : 'border-line-100 hover:border-gr-400 focus:border-primary',
              )}
            />
            {errors.promptText && <p className="text-caption-lg-400 text-danger">{errors.promptText}</p>}
          </div>

          <div className="flex items-center justify-between rounded-xl bg-bg-200 px-4 py-3">
            <div>
              <p className="text-caption-lg-500 text-gr-100">노출</p>
              <p className="text-caption text-gr-300">끄면 메인·검색·북마크에서 보이지 않아요.</p>
            </div>
            <Switch checked={visible} onChange={setVisible} label="노출" />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-line-100 px-6 py-4">
        <button type="button" onClick={onClose} className="h-11 rounded-md px-4 text-caption-lg-500 text-gr-200 hover:bg-bg-300 hover:text-gr-100">
          취소
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={submitting || uploading.before || uploading.after}
          className="h-11 rounded-md bg-primary px-6 text-caption-lg-500 text-white hover:opacity-90 disabled:opacity-50"
        >
          {mode === 'create' ? '등록' : '저장'}
        </button>
      </div>
    </Modal>
  );
}

function ImageDrop({
  label,
  url,
  uploading,
  invalid,
  onFile,
  onClear,
}: {
  label: string;
  url: string;
  uploading: boolean;
  invalid: boolean;
  onFile: (f: File) => void;
  onClear: () => void;
}) {
  const [over, setOver] = useState(false);

  return (
    <div>
      <p className="mb-1 text-caption text-gr-200">{label}</p>
      {url ? (
        <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-bg-300">
          <img src={url} alt={`${label} 미리보기`} className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={onClear}
            aria-label={`${label} 지우기`}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur hover:bg-black/70"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) onFile(f);
          }}
          className={cn(
            'flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-gr-300 transition-colors',
            over ? 'border-primary bg-primary-soft text-primary' : invalid ? 'border-danger' : 'border-line-100 hover:border-gr-400 hover:text-gr-200',
            uploading && 'pointer-events-none',
          )}
        >
          {uploading ? (
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          ) : (
            <>
              <ImagePlus size={26} />
              <span className="text-caption-lg-500">{over ? '여기에 놓기' : '이미지 올리기'}</span>
            </>
          )}
          <input
            type="file"
            accept={ALLOWED_TYPES.join(',')}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFile(f);
              e.target.value = '';
            }}
          />
        </label>
      )}
    </div>
  );
}
