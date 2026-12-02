'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ChevronsUpDown, FileText, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { adminApi } from '@/lib/api';
import type { PromptAdminItem } from '@/types';
import PromptFormModal from '@/components/admin/PromptFormModal';
import CategoryManager from '@/components/admin/CategoryManager';
import { cn } from '@/lib/utils';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import EmptyState from '@/components/common/EmptyState';
import Switch from '@/components/ui/Switch';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import Badge from '@/components/ui/Badge';
import { formatCount } from '@/components/cards/PromptCard';
import { useMounted } from '@/hooks/useMounted';

// 관리 (프롬프트 등록·수정·삭제) (기획서 13장). 관리자만.
export default function AdminPromptsPage() {
  const mounted = useMounted();
  const { isAuthenticated, isAdmin } = useAuthStore();

  if (!mounted) return null;
  if (!isAuthenticated || !isAdmin)
    return <EmptyState icon={<Lock size={24} />} title="관리자만 볼 수 있는 페이지예요" />;
  return <AdminContent />;
}

type SortKey = 'title' | 'type' | 'copyCount' | 'visible' | 'createdAt';
// 처음 눌렀을 때 방향: 제목 가나다순, 종류 이미지 먼저, 복사 많은 순, 노출된 것 먼저, 최신순
const DEFAULT_DIR: Record<SortKey, 'asc' | 'desc'> = { title: 'asc', type: 'asc', copyCount: 'desc', visible: 'desc', createdAt: 'desc' };

// 누르면 정렬되는 표 머리글. 지금 정렬 중인 칸만 진하게 + 화살표
function SortHeader({
  label,
  k,
  sort,
  onSort,
  center,
}: {
  label: string;
  k: SortKey;
  sort: { key: SortKey; dir: 'asc' | 'desc' };
  onSort: (k: SortKey) => void;
  center?: boolean;
}) {
  const active = sort.key === k;
  const Icon = !active ? ChevronsUpDown : sort.dir === 'asc' ? ChevronUp : ChevronDown;
  return (
    <button
      type="button"
      onClick={() => onSort(k)}
      aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={`group inline-flex items-center gap-0.5 transition-colors hover:text-gr-100 ${center ? 'justify-center' : ''} ${
        active ? 'text-gr-100' : ''
      }`}
    >
      {label}
      <Icon size={14} className={active ? 'text-gr-100' : 'text-gr-400 group-hover:text-gr-200'} />
    </button>
  );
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
  // 표 머리글 눌러서 정렬. 기본은 등록일 최신순
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'createdAt', dir: 'desc' });
  const onSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: DEFAULT_DIR[key] }));
  const [tab, setTab] = useState<'prompts' | 'categories'>('prompts');
  const [catCreating, setCatCreating] = useState(false);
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
    () =>
      (prompts ?? [])
        .sort((a, b) => {
          const sign = sort.dir === 'asc' ? 1 : -1;
          if (sort.key === 'title') return sign * a.title.localeCompare(b.title, 'ko');
          if (sort.key === 'copyCount') return sign * (a.copyCount - b.copyCount);
          // 종류: 올림 = 이미지 먼저, 내림 = 텍스트 먼저
          if (sort.key === 'type') return sign * (a.type ?? 'image').localeCompare(b.type ?? 'image');
          if (sort.key === 'visible') return sign * (Number(a.visible) - Number(b.visible));
          return sign * a.createdAt.localeCompare(b.createdAt);
        }),
    [prompts, sort],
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

  // 수정 · 삭제 아이콘 (머리글에 「수정 / 삭제」)
  const actions = (p: PromptAdminItem) => (
    <div className="flex items-center justify-center gap-1">
      <IconButton label="수정" onClick={() => setForm({ mode: 'edit', item: p })}>
        <Pencil size={16} />
      </IconButton>
      <IconButton label="삭제" danger onClick={() => setDeleting(p)}>
        <Trash2 size={16} />
      </IconButton>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-24 pt-4 md:px-6 md:pt-8">
      {/* 위: 제목 */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-heading-md text-gr-100 md:text-heading-lg">관리</h1>
      </div>

      {/* 탭: 프롬프트 / 카테고리 — 헤더 메뉴와 같은 글자 버튼 */}
      <div className="mb-5 mt-3 flex items-center justify-between gap-3 md:mb-6">
      <div role="tablist" aria-label="관리 메뉴" className="-ml-3 flex items-center gap-1">
        {(
          [
            { key: 'prompts', label: '프롬프트', count: prompts?.length },
            { key: 'categories', label: '카테고리' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'flex h-9 items-center gap-1.5 rounded-full px-3 text-body-500 transition-colors',
              tab === t.key ? 'font-semibold text-gr-100' : 'text-gr-300 hover:text-gr-100',
            )}
          >
            {t.label}
            {'count' in t && t.count !== undefined && <span className={tab === t.key ? 'text-primary' : ''}>{t.count}</span>}
          </button>
        ))}
      </div>

        {tab === 'prompts' ? (
          <Button size="sm" onClick={() => setForm({ mode: 'create', item: null })}>
            <Plus size={16} />
            프롬프트 등록
          </Button>
        ) : (
          <Button size="sm" onClick={() => setCatCreating(true)}>
            <Plus size={16} />
            카테고리 등록
          </Button>
        )}
      </div>

      {tab === 'categories' ? (
        <CategoryManager creating={catCreating} onCloseCreate={() => setCatCreating(false)} />
      ) : (
      <>
      {prompts === null ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-[72px] rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        // 빈 목록 규칙(DESIGN_SYSTEM.md 4): 아이콘 없이 회색 글자 한 줄
        <p className="py-24 text-center text-body-400 text-gr-200">
          아직 프롬프트가 없어요
        </p>
      ) : (
        <>
          {/* PC: 표 */}
          <div className="hidden overflow-hidden rounded-xl border border-line-100 md:block">
            <table className="w-full text-left">
              <thead className="text-caption-lg-500 text-gr-300">
                <tr>
                  {/* 정렬 규칙: 썸네일·제목은 왼쪽, 나머지는 모두 가운데 */}
                  <th className="w-[92px] py-3 pl-5 font-medium">썸네일</th>
                  <th className="py-3 pl-2 font-medium">
                    <SortHeader label="제목" k="title" sort={sort} onSort={onSort} />
                  </th>
                  <th className="w-24 py-3 text-center font-medium">
                    <SortHeader label="종류" k="type" sort={sort} onSort={onSort} center />
                  </th>
                  <th className="w-28 py-3 text-center font-medium">
                    <SortHeader label="복사 수" k="copyCount" sort={sort} onSort={onSort} center />
                  </th>
                  <th className="w-24 py-3 text-center font-medium">
                    <SortHeader label="노출" k="visible" sort={sort} onSort={onSort} center />
                  </th>
                  <th className="w-32 py-3 text-center font-medium">
                    <SortHeader label="등록일" k="createdAt" sort={sort} onSort={onSort} center />
                  </th>
                  <th className="w-[120px] py-3 pr-4 text-center font-medium">수정 / 삭제</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-t border-line-100 text-caption-lg-400 text-gr-100 transition-colors hover:bg-bg-200">
                    <td className="py-3 pl-5">
                      <Thumb src={p.afterImageUrl} text={p.type === 'text' && !p.afterImageUrl} dim={!p.visible} />
                    </td>
                    <td className={`max-w-0 truncate py-3 pl-2 pr-4 text-body-500 ${p.visible ? '' : 'text-gr-300'}`}>{p.title}</td>
                    <td className="py-3 text-center">
                      <Badge tone={p.type === 'text' ? 'primary' : 'neutral'}>{p.type === 'text' ? '텍스트' : '이미지'}</Badge>
                    </td>
                    <td className="py-3 text-center tabular-nums">{formatCount(p.copyCount)}</td>
                    <td className="py-3">
                      <div className="flex justify-center">
                        <Switch checked={p.visible} onChange={() => toggleVisible(p)} label={`${p.title} 노출`} />
                      </div>
                    </td>
                    <td className="py-3 text-center tabular-nums text-gr-200">{formatDate(p.createdAt)}</td>
                    <td className="py-3 pr-4">{actions(p)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 휴대폰: 한 줄 카드 */}
          <ul className="flex flex-col gap-2 md:hidden">
            {filtered.map((p) => (
              <li key={p.id} className="rounded-xl border border-line-100 p-3">
                {/* 위: 썸네일 + 제목 · 정보 / 아래: 노출 스위치 + 수정·삭제 */}
                <div className="flex items-center gap-3">
                  <Thumb src={p.afterImageUrl} text={p.type === 'text' && !p.afterImageUrl} dim={!p.visible} />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-body-500 ${p.visible ? 'text-gr-100' : 'text-gr-300'}`}>{p.title}</p>
                    <p className="mt-0.5 text-caption text-gr-300">
                      {p.type === 'text' ? '텍스트' : '이미지'} · 복사 {formatCount(p.copyCount)} · {formatDate(p.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-line-100 pt-2">
                  <label className="flex items-center gap-2 text-caption-lg-500 text-gr-200">
                    <Switch checked={p.visible} onChange={() => toggleVisible(p)} label={`${p.title} 노출`} />
                    노출
                  </label>
                  {actions(p)}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      </>
      )}

      {form && (
        <PromptFormModal mode={form.mode} initialData={form.item} onClose={() => setForm(null)} onSuccess={fetchPrompts} />
      )}
      <ConfirmDialog
        open={!!deleting}
        title="프롬프트를 삭제할까요?"
        description={deleting ? `「${deleting.title}」 삭제 후에는 되돌릴 수 없어요.` : undefined}
        confirmLabel="삭제"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

// 썸네일: 실제 사진이 가로형이라 4:3. 텍스트는 문서 아이콘
function Thumb({ src, text, dim }: { src: string; text?: boolean; dim?: boolean }) {
  if (text)
    return (
      <div className={`flex h-[42px] w-14 shrink-0 items-center justify-center rounded-md border border-line-100 bg-bg-200 text-gr-300 ${dim ? 'opacity-40' : ''}`}>
        <FileText size={16} />
      </div>
    );
  return (
    <img
      src={src}
      alt=""
      className={`h-[42px] w-14 shrink-0 rounded-md bg-bg-300 object-cover ${dim ? 'opacity-40 grayscale' : ''}`}
    />
  );
}


