'use client';

import BannerCarousel from '@/components/home/BannerCarousel';
import AllPromptsSection from '@/components/home/AllPromptsSection';

// 메인: 주제 선택 + 프롬프트 목록 (기본 정렬은 인기순) → 맨 아래 배너
export default function HomePage() {
  return (
    <div className="pb-16 pt-4 md:pt-8">
      <AllPromptsSection />
      <div className="mt-16 md:mt-20">
        <BannerCarousel />
      </div>
    </div>
  );
}
