import { useEffect, useState } from 'react';

// 로그인 정보는 브라우저에만 있어서, 첫 그림이 끝난 뒤에 읽어야 화면이 어긋나지 않는다.
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
