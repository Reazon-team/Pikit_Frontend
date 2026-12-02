'use client';

import AllPromptsSection from '@/components/home/AllPromptsSection';
import HomeHero from '@/components/home/HomeHero';
import { useUIStore } from '@/stores/uiStore';

// 메인(홈): 요즘 인기 프롬프트 넘겨 보기(HomeHero) → 주제 선택 + 전체 목록
// "이미지"는 인기 영역 없이 주제 칩 + 목록, "텍스트"는 정렬 + 목록 (아직 비어 있음)
export default function HomePage() {
  const kind = useUIStore((s) => s.promptKind);

  return (
    <div className="flex flex-1 flex-col pb-16">
      <HomeHero />
      <div className={kind === 'home' ? 'mt-12 md:mt-32' : 'pt-4 md:pt-8'}>
        <AllPromptsSection key={kind} showCategories={kind !== 'home'} kindType={kind === 'home' ? undefined : kind} />
      </div>
    </div>
  );
}
