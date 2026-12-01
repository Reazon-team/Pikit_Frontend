'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FEATURE_QA } from '@/lib/config';

// 질문해요는 1차 출시에서 숨긴다 (기획서 11장). 코드는 그대로 두고 이 스위치로만 끈다.
// 다시 켜려면 .env 에 NEXT_PUBLIC_FEATURE_QA=true
export default function QaLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    if (!FEATURE_QA) router.replace('/');
  }, [router]);
  return FEATURE_QA ? <>{children}</> : null;
}
