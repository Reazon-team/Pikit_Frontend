'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Lock, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { adminApi } from '@/lib/api';
import type { PromptAdminItem } from '@/types';
import PromptFormModal from '@/components/admin/PromptFormModal';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import EmptyState from '@/components/common/EmptyState';
import Switch from '@/components/ui/Switch';
import { formatCount } from '@/components/cards/PromptCard';
import { useMounted } from '@/hooks/useMounted';

// 프롬프트 관리 (기획서 13장). 관리자만.
export default function AdminPromptsPage() {
  const mounted = useMounted();
  const { isAuthenticated, isAdmin } = useAuthStore();

  if (!mounted) return null;
  if (!isAuthenticated || !isAdmin)
    return <EmptyState icon={<Lock size={24} />} title="관리자만 볼 수 있는 페이지예요" />;
  return <AdminContent />;
}

function formatDate(iso: string) {
  if (!iso) return '-';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

function AdminContent() {
  const showToast = useToastStore((s) => s.show);
  const [prompts, setPrompts] = useState<PromptAdminItem[] | null>(null);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<{ mode: 'create' | 'edit'; item: PromptAdminItem | null } | null>(null);
  const [deleting, setDeleting] = useState<PromptAdminItem | null>(null);

  const fetchPrompts = useCallback(async () => {
    try {
      const data = await adminApi.getPrompts(0, 200);
      setPrompts(data.content);
    } catch {
      setPrompts([]);
      showToast('목록을 불러오지 못했어요.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  const filtered = useMemo(
    () => (prompts ?? []).filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase())),
    [prompts, query],
  );

  const toggleVisible = async (p: PromptAdminItem) => {
    setPrompts((list) => list?.map((x) => (x.id === p.id ? { ...x, visible: !x.visible } : x)) ?? list);
    try {
      await adminApi.toggleVisibility(p.id);
      showToast(p.visible ? '프롬프트를 숨겼어요' : '프롬프트를 노출했어요');
    } catch {
      setPrompts((list) => list?.map((x) => (x.id === p.id ? { ...x, visible: p.visible } : x)) ?? list);
      showToast('변경하지 못했어요.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await adminApi.deletePrompt(deleting.id);
      setPrompts((list) => list?.filter((x) => x.id !== deleting.id) ?? list);
      showToast('프롬프트를 삭제했어요');
    } catch {
      showToast('삭제하지 못했어요.', 'error');
    } finally {
      setDeleting(null);
    }
  };

  const actions = (p: PromptAdminItem) => (
    <div className="flex items-center gap-1">
      <IconButton label="수정" onClick={() => setForm({ mode: 'edit', item: p })}>
        <Pencil size={17} />
      </IconButton>
      <IconButton label="삭제" danger onClick={() => setDeleting(p)}>
        <Trash2 size={17} />
      </IconButton>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-8 md:px-6 md:pt-12">
      {/* 위: 제목 / 검색 / 등록 */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-heading-md text-gr-100 md:text-heading-lg">
          프롬프트 관리
          {prompts && <span className="ml-1.5 text-primary">{prompts.length}</span>}
          {prompts && <span className="font-normal">개</span>}
        </h1>
        <div className="flex gap-2">
          <div className="relative flex-1 md:w-[280px] md:flex-none">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gr-300" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="제목으로 찾기"
              aria-label="제목으로 찾기"
              className="h-11 w-full rounded-md border border-line-100 bg-bg-100 pl-10 pr-9 text-caption-lg-400 text-gr-100 outline-none placeholder:text-gr-300 focus:border-primary"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="검색어 지우기"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-gr-300 hover:text-gr-100"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setForm({ mode: 'create', item: null })}
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-md bg-primary px-4 text-caption-lg-500 text-white hover:opacity-90"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">프롬프트 등록</span>
            <span className="sm:hidden">등록</span>
          </button>
        </div>
      </div>

      {prompts === null ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-[72px] rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState title={query ? '찾는 프롬프트가 없어요' : '등록된 프롬프트가 없어요'} />
      ) : (
        <>
          {/* PC: 표 */}
          <div className="hidden overflow-hidden rounded-xl border border-line-100 md:block">
            <table className="w-full text-left">
              <thead className="bg-bg-200 text-caption-lg-500 text-gr-200">
                <tr>
                  <th className="w-[88px] py-3 pl-5 font-medium">썸네일</th>
                  <th className="py-3 pl-2 font-medium">제목</th>
                  <th className="w-24 py-3 text-right font-medium">복사 수</th>
                  <th className="w-24 py-3 text-center font-medium">노출</th>
                  <th className="w-32 py-3 font-medium">등록일</th>
                  <th className="w-[104px] py-3 pr-5 text-right font-medium" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-t border-line-100 text-caption-lg-400 text-gr-100 transition-colors hover:bg-bg-200/60">
                    <td className="py-3 pl-5">
                      <Thumb src={p.afterImageUrl} dim={!p.visible} />
                    </td>
                    <td className={`max-w-0 truncate py-3 pl-2 pr-4 text-body-500 ${p.visible ? '' : 'text-gr-300'}`}>{p.title}</td>
                    <td className="py-3 text-right tabular-nums">{formatCount(p.copyCount)}</td>
                    <td className="py-3">
                      <div className="flex justify-center">
                        <Switch checked={p.visible} onChange={() => toggleVisible(p)} label={`${p.title} 노출`} />
                      </div>
                    </td>
                    <td className="py-3 tabular-nums text-gr-200">{formatDate(p.createdAt)}</td>
                    <td className="py-3 pr-4">
                      <div className="flex justify-end">{actions(p)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 휴대폰: 한 줄 카드 */}
          <ul className="flex flex-col gap-2 md:hidden">
            {filtered.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl border border-line-100 p-3">
                <Thumb src={p.afterImageUrl} dim={!p.visible} />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-body-500 ${p.visible ? 'text-gr-100' : 'text-gr-300'}`}>{p.title}</p>
                  <p className="mt-0.5 text-caption text-gr-300">
                    복사 {formatCount(p.copyCount)} · {formatDate(p.createdAt)}
                  </p>
                </div>
                <Switch checked={p.visible} onChange={() => toggleVisible(p)} label={`${p.title} 노출`} />
                {actions(p)}
              </li>
            ))}
          </ul>
        </>
      )}

      {form && (
        <PromptFormModal
          mode={form.mode}
          initialData={form.item}
          onClose={() => setForm(null)}
          onSuccess={fetchPrompts}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        title="프롬프트를 삭제할까요?"
        description={deleting ? `“${deleting.title}”을(를) 삭제하면 되돌릴 수 없어요.` : undefined}
        confirmLabel="삭제"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

function Thumb({ src, dim }: { src: string; dim?: boolean }) {
  return (
    <img
      src={src}
      alt=""
      className={`h-12 w-9 shrink-0 rounded-md bg-bg-300 object-cover ${dim ? 'opacity-40 grayscale' : ''}`}
    />
  );
}

function IconButton({
  label,
  danger,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-md text-gr-300 transition-colors hover:bg-bg-300 ${
        danger ? 'hover:text-danger' : 'hover:text-gr-100'
      }`}
    >
      {children}
    </button>
  );
}
