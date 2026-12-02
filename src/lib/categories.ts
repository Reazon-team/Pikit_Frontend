import { Ghost, LayoutGrid, MoreHorizontal, PawPrint, UserRound, UtensilsCrossed, type LucideIcon } from 'lucide-react';

// 메인 목록 위 주제 선택. 여기서 추가·삭제·순서 변경을 한다.
// key 는 서버에 보내는 값(영문), label 은 화면 글자, icon 은 lucide 아이콘.
// 백엔드: 프롬프트에 category 값을 저장하고 /api/prompts?category=pet 처럼 거를 수 있어야 한다.
export interface Category {
  key: string;
  label: string;
  icon: LucideIcon;
}

export const ALL_CATEGORY = 'all';

export const CATEGORIES: Category[] = [
  { key: ALL_CATEGORY, label: '전체', icon: LayoutGrid },
  { key: 'pet', label: '반려동물', icon: PawPrint },
  { key: 'character', label: '캐릭터', icon: Ghost },
  { key: 'person', label: '인물', icon: UserRound },
  { key: 'food', label: '음식', icon: UtensilsCrossed },
  { key: 'etc', label: '기타', icon: MoreHorizontal },
];

// 텍스트 프롬프트 전용 주제. 텍스트 목록 칩과 관리 등록 창에서 쓴다.
export const TEXT_CATEGORIES: Category[] = [
  { key: ALL_CATEGORY, label: '전체', icon: LayoutGrid },
  { key: 'fortune', label: '운세', icon: LayoutGrid },
  { key: 'tarot', label: '타로', icon: LayoutGrid },
  { key: 'love', label: '연애', icon: LayoutGrid },
  { key: 'work', label: '일·공부', icon: LayoutGrid },
  { key: 'etc', label: '기타', icon: MoreHorizontal },
];

export const categoriesFor = (type: 'image' | 'text' | undefined) => (type === 'text' ? TEXT_CATEGORIES : CATEGORIES);
