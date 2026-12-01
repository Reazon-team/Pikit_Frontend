import { Baby, Contact, Ghost, Heart, LayoutGrid, PawPrint, Users, type LucideIcon } from 'lucide-react';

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
  { key: 'couple', label: '커플', icon: Heart },
  { key: 'family', label: '가족', icon: Users },
  { key: 'kids', label: '아이', icon: Baby },
  { key: 'pet', label: '반려동물', icon: PawPrint },
  { key: 'character', label: '캐릭터', icon: Ghost },
  { key: 'profile', label: '프로필', icon: Contact },
];
