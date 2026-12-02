'use client';

import { useUIStore } from '@/stores/uiStore';

// 프롬프트를 누르면 상세 창(모달)을 연다. 검색창이 열려 있으면 닫는다(openDetail 안에서).
// 공유 링크로 바로 들어오면 /prompts/detail?id= 페이지가 그대로 쓰인다.
export function useOpenDetail() {
  return useUIStore((s) => s.openDetail);
}
