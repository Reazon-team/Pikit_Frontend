'use client';

import { useEffect, useState } from 'react';

// 첫 불러오기가 3초 넘게 걸리면 "서버를 깨우는 중"이라고 알려 준다.
// (무료 서버가 잠들었다 깨어날 때 빈 화면처럼 보이는 문제 완화)
export default function SlowServerNotice({ active }: { active: boolean }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) {
      setSlow(false);
      return;
    }
    const t = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(t);
  }, [active]);

  if (!slow) return null;
  return (
    <div role="status" className="mb-4 flex items-center gap-2.5 rounded-xl bg-primary-soft px-4 py-3 text-caption-lg-400 text-gr-100">
      <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      서버를 깨우는 중이에요. 처음 접속할 때는 최대 1분쯤 걸릴 수 있어요.
    </div>
  );
}
