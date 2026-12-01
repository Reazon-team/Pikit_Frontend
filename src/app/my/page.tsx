'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// 예전 "마이페이지" 주소. 북마크 페이지로 옮겼다.
export default function MyPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/bookmarks');
  }, [router]);
  return null;
}
