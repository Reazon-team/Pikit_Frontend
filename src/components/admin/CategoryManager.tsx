'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useCategoryStore } from '@/stores/categoryStore';
import { useToastStore } from '@/stores/toastStore';
import IconButton from '@/components/ui/IconButton';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import TextField from '@/components/ui/TextField';
import Modal from '@/components/common/Modal';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import type { CategoryItem } from '@/types';

type Kind = 'image' | 'text';
type Row = CategoryItem & { type: Kind; index: number; movable: number };

// 관리 > 카테고리 탭. 위 칩으로 이미지 / 텍스트 중 하나를 골라 그 종류의 카테고리만 표로 본다.
// 등록은 탭 줄의 「카테고리 등록」 버튼(관리 페이지가 creating 으로 알려 준다), 수정·삭제는 줄 끝 아이콘.
// 「기타」는 기본 카테고리라 지울 수 없고 늘 맨 뒤(삭제한 카테고리의 프롬프트가 여기로 옮겨진다).
export default function CategoryManager({ creating, onCloseCreate }: { creating: boolean; onCloseCreate: () => void }) {
  const image = useCategoryStore((s) => s.lists.image);
  const text = useCategoryStore((s) => s.lists.text);
  const load = useCategoryStore((s) => s.load);
  const setList = useCategoryStore((s) => s.setList);
  const showToast = useToastStore((s) => s.show);
  const [kind, setKind] = useState<Kind>('image');
  const [editing, setEditing] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);

  // 관리 화면에서는 늘 최신(프롬프트 수 포함)으로
  useEffect(() => {
    load('image', true);
    load('text', true);
  }, [load]);

  const fail = (e: unknown) => showToast(e instanceof Error ? e.message : '저장하지 못했어요.', 'error');

  const toRows = (list: CategoryItem[] | undefined, type: Kind): Row[] => {
    const movable = (list ?? []).filter((c) => c.key !== 'etc').length;
    return (list ?? []).map((c, index) => ({ ...c, type, index, movable }));
  };
  const current = kind === 'image' ? image : text;
  const rows = current ? toRows(current, kind) : null;

  const move = async (r: Row, d: -1 | 1) => {
    const list = r.type === 'image' ? image : text;
    if (!list) return;
    const next = [...list];
    [next[r.index], next[r.index + d]] = [next[r.index + d], next[r.index]];
    setList(r.type, next); // 화면 먼저 바꾸고
    try {
      setList(r.type, await adminApi.reorderCategories(r.type, next.map((c) => c.key)));
    } catch (e) {
      fail(e);
      load(r.type, true);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await adminApi.deleteCategory(deleting.type, deleting.key);
      showToast(`「${deleting.label}」 카테고리를 삭제했어요`);
      setDeleting(null);
      await load(deleting.type, true);
    } catch (e) {
      fail(e);
    }
  };

  return (
    <>
      {/* 종류 고르기: 이미지 / 텍스트 (각각 개수) */}
      <div role="tablist" aria-label="카테고리 종류" className="mb-4 flex gap-1.5">
        {(
          [
            { key: 'image', label: '이미지', n: image?.length },
            { key: 'text', label: '텍스트', n: text?.length },
          ] as const
        ).map((o) => (
          <Chip key={o.key} role="tab" aria-selected={kind === o.key} selected={kind === o.key} onClick={() => setKind(o.key)}>
            {o.label}
            {o.n !== undefined && <span className="ml-1 opacity-60">{o.n}</span>}
          </Chip>
        ))}
      </div>

      {rows === null ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-14 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line-100">
          <table className="w-full min-w-[480px] text-left">
            <thead className="text-caption-lg-500 text-gr-300">
              <tr>
                {/* 정렬 규칙: 이름만 왼쪽, 나머지는 모두 가운데 */}
                <th className="py-3 pl-5 font-medium">이름</th>
                <th className="w-28 py-3 text-center font-medium">프롬프트 수</th>
                <th className="w-28 py-3 text-center font-medium">순서</th>
                <th className="w-32 py-3 pr-2 text-center font-medium">수정 / 삭제</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isEtc = r.key === 'etc';
                return (
                  <tr key={`${r.type}-${r.key}`} className="border-t border-line-100 text-caption-lg-400 text-gr-100 transition-colors hover:bg-bg-200">
                    <td className="h-14 py-2 pl-5">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-caption-lg-500">{r.label}</span>
                        {isEtc && <Badge>기본</Badge>}
                      </div>
                    </td>
                    <td className="text-center tabular-nums">{r.count ?? '-'}</td>
                    <td>
                      <div className="flex justify-center">
                        {isEtc ? (
                          <span className="text-gr-300">맨 뒤</span>
                        ) : (
                          <>
                            <IconButton label="위로" onClick={() => move(r, -1)} disabled={r.index === 0} className="disabled:opacity-25">
                              <ArrowUp size={16} />
                            </IconButton>
                            <IconButton label="아래로" onClick={() => move(r, 1)} disabled={r.index >= r.movable - 1} className="disabled:opacity-25">
                              <ArrowDown size={16} />
                            </IconButton>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="pr-2">
                      <div className="flex justify-center">
                        <IconButton label="수정" onClick={() => setEditing(r)}>
                          <Pencil size={16} />
                        </IconButton>
                        <IconButton label="삭제" danger onClick={() => setDeleting(r)} disabled={isEtc} className={cn(isEtc && 'invisible')}>
                          <Trash2 size={16} />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {(creating || editing) && (
        <CategoryFormModal
          item={editing}
          defaultType={kind}
          onClose={() => {
            setEditing(null);
            onCloseCreate();
          }}
          onSaved={(type) => load(type, true)}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        title="카테고리를 삭제할까요?"
        description={
          deleting
            ? deleting.count
              ? `「${deleting.label}」 카테고리의 프롬프트 ${deleting.count}개는 「기타」로 옮겨져요.`
              : `「${deleting.label}」 삭제 후에는 되돌릴 수 없어요.`
            : undefined
        }
        confirmLabel="삭제"
        danger
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

// 카테고리 등록·수정 창. 프롬프트 등록 창과 같은 모양(종류 칩 → 이름 → 아래 취소/등록).
// 수정할 때는 종류를 바꿀 수 없다.
function CategoryFormModal({
  item,
  defaultType,
  onClose,
  onSaved,
}: {
  item: Row | null;
  defaultType: Kind;
  onClose: () => void;
  onSaved: (t: Kind) => void;
}) {
  const showToast = useToastStore((s) => s.show);
  const [type, setType] = useState<Kind>(item?.type ?? defaultType);
  const [label, setLabel] = useState(item?.label ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const name = label.trim();
    if (!name) return setError('카테고리 이름을 입력해 주세요.');
    setSaving(true);
    try {
      if (item) await adminApi.updateCategory(item.type, item.key, name);
      else await adminApi.createCategory(type, name);
      showToast(item ? '카테고리를 수정했어요' : `「${name}」 카테고리를 등록했어요`);
      onSaved(item?.type ?? type);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : '저장하지 못했어요.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} className="flex max-w-[440px] flex-col" labelledBy="category-form-title">
      <div className="px-6 pb-2 pt-6">
        <h2 id="category-form-title" className="text-heading-md text-gr-100">
          {item ? '카테고리 수정' : '카테고리 등록'}
        </h2>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="flex flex-col gap-6 px-6 pb-6 pt-3">
          <div>
            <p className="mb-2 text-caption-lg-500 text-gr-100">종류</p>
            <div role="radiogroup" aria-label="종류" className="flex gap-1.5">
              {(
                [
                  { key: 'image', label: '이미지' },
                  { key: 'text', label: '텍스트' },
                ] as const
              ).map((o) => (
                <Chip
                  key={o.key}
                  role="radio"
                  aria-checked={type === o.key}
                  selected={type === o.key}
                  disabled={!!item && item.type !== o.key}
                  onClick={() => setType(o.key)}
                  className="disabled:opacity-40"
                >
                  {o.label}
                </Chip>
              ))}
            </div>
          </div>
          <TextField
            label="카테고리 이름"
            placeholder={type === 'text' ? '예: 운세' : '예: 반려동물'}
            value={label}
            maxLength={12}
            autoFocus
            onChange={(e) => {
              setLabel(e.target.value);
              setError(null);
            }}
            error={error}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 px-6 pb-6 pt-4">
          <Button type="button" variant="secondary" size="lg" onClick={onClose}>
            취소
          </Button>
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? '저장 중…' : item ? '저장' : '등록'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
