'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUIStore } from '@/stores/uiStore';

// 회원가입은 로그인 모달 안으로 옮겼다. 예전 주소로 오면 메인에서 회원가입 화면을 연다.
export default function SignupPage() {
  const router = useRouter();
  const openLoginModal = useUIStore((s) => s.openLoginModal);
  useEffect(() => {
    router.replace('/');
    openLoginModal('signup');
  }, [router, openLoginModal]);
  return null;
}
