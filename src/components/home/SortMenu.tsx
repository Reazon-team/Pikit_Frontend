'use client';

import Dropdown from '@/components/ui/Dropdown';

export type SortKey = 'popular' | 'latest';

const OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'popular', label: '인기순' },
  { key: 'latest', label: '최신순' },
];

// 정렬 고르기 상자 (인기순 / 최신순)
export default function SortMenu({ value, onChange }: { value: SortKey; onChange: (v: SortKey) => void }) {
  return <Dropdown label="정렬" value={value} options={OPTIONS} onChange={onChange} />;
}
