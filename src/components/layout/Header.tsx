'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Search } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { authApi } from '@/lib/api';
import { FEATURE_QA } from '@/lib/config';
import { cn } from '@/lib/utils';

// 헤더 (기획서 6.1·6.2)
// 왼쪽: 로고 + (관리자) 프롬프트 관리 / 가운데(PC): 넓은 검색 / 오른쪽: 🔍(휴대폰) + [로그인] 또는 [닉네임 님 ⌄]
// "프롬프트" 메뉴는 로고와 겹쳐서 뺐다. 질문해요는 FEATURE_QA 가 켜질 때만 보인다.
const Header = () => {
  const { isAuthenticated, isAdmin, user } = useAuthStore();
  const openLoginModal = useUIStore((s) => s.openLoginModal);
  const openSearch = useUIStore((s) => s.openSearch);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 단축키: "/" 또는 ⌘K(Ctrl+K) 로 검색 열기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable;
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openSearch]);

  const navItems = [
    ...(FEATURE_QA ? [{ label: '질문해요', href: '/qa' }] : []),
    ...(mounted && isAuthenticated && isAdmin ? [{ label: '프롬프트 관리', href: '/admin/prompts' }] : []),
  ];

  return (
    // 스크롤하면 화면에 붙은 막대 → 양옆·위에 여백이 생긴 둥근 띠로 떠 있게.
    // 전체 높이는 64px 로 그대로라 아래 내용이 튀지 않는다. (위 여백 8px + 띠 56px)
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-[padding,background-color] duration-300 ease-out',
        scrolled ? 'bg-transparent px-2 pt-2 md:px-4' : 'border-b border-line-100 bg-bg-100',
      )}
    >
      <div
        className={cn(
          'mx-auto flex max-w-[1280px] items-center gap-4 border px-4 transition-all duration-300 ease-out md:gap-8 md:px-6',
          scrolled
            ? 'h-14 max-w-[1232px] rounded-2xl border-white/60 bg-bg-100/75 shadow-[0_8px_30px_rgba(0,0,0,.08)] backdrop-blur-xl md:px-5'
            : 'h-16 rounded-none border-transparent bg-transparent shadow-none',
        )}
      >
        {/* 왼쪽 */}
        <div className="flex shrink-0 items-center gap-7">
          <Link href="/" aria-label="Pikit 홈" className="flex items-center">
            <img src="/logo.png" alt="Pikit" className="h-[22px] w-auto" />
          </Link>
          {navItems.length > 0 && (
            <nav className="hidden items-center gap-6 md:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'text-body-500 transition-colors hover:text-gr-100',
                    pathname.startsWith(item.href) ? 'font-semibold text-gr-100' : 'text-gr-200',
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        {/* 가운데: PC 검색 (누르면 통합 검색이 열린다) */}
        <button
          type="button"
          onClick={openSearch}
          className="group mx-auto hidden h-10 w-full max-w-[560px] items-center gap-2.5 rounded-lg border border-line-100 bg-bg-100 px-3.5 text-left transition-colors hover:border-gr-400 md:flex"
        >
          <Search size={18} className="shrink-0 text-gr-300 group-hover:text-gr-200" />
          <span className="flex-1 truncate text-caption-lg-400 text-gr-300">프롬프트를 검색하세요</span>
          <kbd className="rounded-md border border-line-100 bg-bg-100 px-1.5 py-0.5 font-sans text-caption text-gr-300">/</kbd>
        </button>

        {/* 오른쪽 */}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 md:ml-0">
          <button
            type="button"
            onClick={openSearch}
            aria-label="검색"
            className="flex h-9 w-9 items-center justify-center rounded-full text-gr-100 transition-colors hover:bg-bg-300 md:hidden"
          >
            <Search size={20} />
          </button>

          {!mounted ? (
            <div className="h-9 w-[68px]" />
          ) : isAuthenticated && user ? (
            <AccountMenu nickname={user.nickname} isAdmin={isAdmin} />
          ) : (
            <button
              type="button"
              onClick={() => openLoginModal()}
              className="h-9 rounded-md bg-primary px-4 text-caption-lg-500 text-white transition-opacity hover:opacity-90"
            >
              로그인
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

// 계정 드롭다운: 북마크 / 계정 설정 / (관리자, 휴대폰에서만) 프롬프트 관리 / 로그아웃
function AccountMenu({ nickname, isAdmin }: { nickname: string; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      /* 무시 */
    }
    clearAuth();
    setOpen(false);
    if (pathname === '/') window.location.reload();
    else router.push('/');
  };

  const itemClass =
    'flex h-11 w-full items-center rounded-md px-3 text-left text-caption-lg-500 text-gr-100 transition-colors hover:bg-bg-200';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          'flex h-9 max-w-[180px] items-center gap-1 rounded-md pl-3 pr-2 text-caption-lg-500 text-gr-100 transition-colors hover:bg-bg-300',
          open && 'bg-bg-300',
        )}
      >
        <span className="truncate">{nickname}</span>
        <span className="shrink-0 font-normal">님</span>
        <ChevronDown size={16} className={cn('shrink-0 text-gr-200 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="menu"
          className="fixed left-4 right-4 top-[60px] z-50 rounded-xl border border-line-100 bg-bg-100 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,.12)] animate-[pop-in_.14s_ease-out] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[240px]"
        >
          <Link href="/bookmarks" role="menuitem" className={itemClass}>
            북마크
          </Link>
          <Link href="/settings" role="menuitem" className={itemClass}>
            계정 설정
          </Link>
          {isAdmin && (
            <Link href="/admin/prompts" role="menuitem" className={cn(itemClass, 'md:hidden')}>
              프롬프트 관리
            </Link>
          )}
          <button type="button" role="menuitem" onClick={logout} className={cn(itemClass, 'text-gr-200')}>
            로그아웃
          </button>
        </div>
      )}
    </div>
  );
}

export { Header };
