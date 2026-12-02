'use client';

import { useEffect } from 'react';
import { create } from 'zustand';
import { categoryApi } from '@/lib/api';
import { ALL_CATEGORY, CATEGORIES, TEXT_CATEGORIES } from '@/lib/categories';
import type { CategoryItem } from '@/types';

type Kind = 'image' | 'text';

// 주제 목록을 서버에서 한 번 받아 두고 여러 화면(목록 상자·등록 창·관리)이 같이 쓴다.
// 관리에서 바꾸면 setList 로 바로 반영된다. 서버가 안 되면 코드에 적힌 기본 목록을 쓴다.
const fallback = (k: Kind): CategoryItem[] =>
  (k === 'text' ? TEXT_CATEGORIES : CATEGORIES).filter((c) => c.key !== ALL_CATEGORY).map(({ key, label }) => ({ key, label }));

interface CategoryState {
  lists: Partial<Record<Kind, CategoryItem[]>>;
  load: (k: Kind, force?: boolean) => Promise<void>;
  setList: (k: Kind, list: CategoryItem[]) => void;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  lists: {},
  load: async (k, force) => {
    if (!force && get().lists[k]) return;
    try {
      const list = await categoryApi.list(k);
      set((s) => ({ lists: { ...s.lists, [k]: list } }));
    } catch {
      set((s) => ({ lists: { ...s.lists, [k]: s.lists[k] ?? fallback(k) } }));
    }
  },
  setList: (k, list) => set((s) => ({ lists: { ...s.lists, [k]: list } })),
}));

export function useCategories(k: Kind): CategoryItem[] {
  const list = useCategoryStore((s) => s.lists[k]);
  const load = useCategoryStore((s) => s.load);
  useEffect(() => {
    load(k);
  }, [k, load]);
  return list ?? fallback(k);
}
