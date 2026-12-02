'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Search, UserRound } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { authApi } from '@/lib/api';
import { FEATURE_QA } from '@/lib/config';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import ThemeToggle from '@/components/layout/ThemeToggle';

// 헤더 (기획서 6.1·6.2)
// 왼쪽: 로고 + (관리자) 관리 / 가운데(PC): 넓은 검색 / 오른쪽: 🔍(휴대폰) + [로그인] 또는 [닉네임 님 ⌄]
// "프롬프트" 메뉴는 로고와 겹쳐서 뺐다. 질문해요는 FEATURE_QA 가 켜질 때만 보인다.
const Header = () => {
  const { isAuthenticated, isAdmin, user } = useAuthStore();
  const openLoginModal = useUIStore((s) => s.openLoginModal);
  const openSearch = useUIStore((s) => s.openSearch);
  const promptKind = useUIStore((s) => s.promptKind);
  const setPromptKind = useUIStore((s) => s.setPromptKind);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 4);
    };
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
    ...(mounted && isAuthenticated && isAdmin ? [{ label: '관리', href: '/admin/prompts' }] : []),
  ];

  // 메인 맨 위(주황 띠가 있을 때)에서는 헤더도 주황 바탕. 스크롤하면 흰 띠로 바뀐다.
  const onBrand = pathname === '/' && promptKind === 'home' && !scrolled;

  return (
    // 스크롤하면 화면에 붙은 막대 → 양옆·위에 여백이 생긴 둥근 띠로 떠 있게.
    // 전체 높이는 64px 로 그대로라 아래 내용이 튀지 않는다. (위 여백 8px + 띠 56px)
    <header
      className={cn(
        'top-0 z-50 w-full transition-[padding,background-color,transform,opacity] duration-300 ease-out',
        'sticky',
        scrolled
          ? 'bg-transparent px-2 pt-2 md:px-4'
          : onBrand
            ? 'bg-transparent'
            : 'bg-bg-100',
      )}
    >
      <div
        className={cn(
          'mx-auto flex max-w-[1280px] items-center gap-4 border px-4 transition-all duration-300 ease-out md:gap-8 md:px-6',
          scrolled
            ? 'h-14 max-w-[1232px] rounded-2xl border-white/60 bg-bg-100/75 dark:border-white/10 shadow-[0_8px_30px_rgba(0,0,0,.08)] backdrop-blur-xl md:px-5'
            : 'h-16 rounded-none border-transparent bg-transparent shadow-none',
        )}
      >
        {/* 왼쪽 */}
        <div className="flex shrink-0 items-center gap-3 md:gap-5">
          <Link href="/" aria-label="Pikit 홈" onClick={() => setPromptKind('home')} className="flex items-center">
            <img src="/logo.png" alt="Pikit" className="h-[22px] w-auto dark:hidden" />
            <img src="/logo-on-dark.png" alt="" aria-hidden className="hidden h-[22px] w-auto dark:block" />
          </Link>
          {/* 이미지 / 텍스트 (+ 관리자: 관리) — 모두 같은 버튼 모양·간격. 스크롤해도 항상 보인다 */}
          <div className="flex items-center gap-1 md:gap-2">
            <KindMenu onBrand={onBrand} />
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'hidden h-9 items-center rounded-full px-2.5 text-body-500 text-gr-100 transition-opacity hover:opacity-85 md:flex md:px-3',
                  pathname.startsWith(item.href) && 'font-semibold',
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* 가운데: PC 검색 (누르면 통합 검색이 열린다) */}
        <button
          type="button"
          onClick={openSearch}
          className={cn(
            'group mx-auto hidden h-10 w-full max-w-[560px] items-center gap-2.5 rounded-lg border px-3.5 text-left transition-colors md:flex',
            onBrand ? 'border-transparent bg-bg-100/70 hover:bg-bg-100' : 'border-line-100 bg-bg-100 hover:border-gr-400',
          )}
        >
          <Search size={18} className={cn('shrink-0', onBrand ? 'text-gr-300' : 'text-gr-300 group-hover:text-gr-200')} />
          <span className={cn('flex-1 truncate text-caption-lg-400', onBrand ? 'text-gr-300' : 'text-gr-300')}>프롬프트를 검색하세요</span>
          <kbd
            className={cn(
              'rounded-md border px-1.5 py-0.5 font-sans text-caption',
              onBrand ? 'border-line-100 bg-transparent text-gr-300' : 'border-line-100 bg-bg-100 text-gr-300',
            )}
          >
            /
          </kbd>
        </button>

        {/* 오른쪽 */}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 md:ml-0">
          <button
            type="button"
            onClick={openSearch}
            aria-label="검색"
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full transition-colors md:hidden',
              onBrand ? 'text-gr-100 hover:bg-black/5 dark:hover:bg-white/10' : 'text-gr-100 hover:bg-bg-300',
            )}
          >
            <Search size={20} />
          </button>

          <ThemeToggle onBrand={onBrand} />

          {!mounted ? (
            <div className="h-9 w-[68px]" />
          ) : isAuthenticated && user ? (
            <AccountMenu nickname={user.nickname} isAdmin={isAdmin} onBrand={onBrand} />
          ) : (
            <Button size="sm" onClick={() => openLoginModal()} className="px-4">
              로그인
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

// 계정 드롭다운: 북마크 / 계정 설정 / (관리자, 휴대폰에서만) 관리 / 로그아웃
export function AccountMenu({ nickname, isAdmin, onBrand }: { nickname: string; isAdmin: boolean; onBrand?: boolean }) {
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
          'flex h-9 max-w-[180px] items-center justify-center gap-1 rounded-full w-9 sm:w-auto sm:rounded-md sm:pl-3 sm:pr-2 text-caption-lg-500 transition-colors',
          'text-gr-100',
          onBrand ? 'hover:bg-black/5 dark:hover:bg-white/10' : 'hover:bg-bg-300',
          open && (onBrand ? 'bg-black/5 dark:bg-white/10' : 'bg-bg-300'),
        )}
      >
        {/* 휴대폰은 자리가 좁아 사람 아이콘만, 큰 화면은 「닉네임 님 ⌄」 */}
        <UserRound size={20} className="sm:hidden" aria-label={`${nickname} 님 메뉴`} />
        <span className="hidden truncate sm:inline">{nickname}</span>
        <span className="hidden shrink-0 font-normal sm:inline">님</span>
        <ChevronDown size={16} className={cn('hidden shrink-0 text-gr-200 transition-transform sm:block', open && 'rotate-180')} />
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
              관리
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

export function KindMenu({ onBrand }: { onBrand?: boolean }) {
  const kind = useUIStore((s) => s.promptKind);
  const setKind = useUIStore((s) => s.setPromptKind);
  const router = useRouter();
  const pathname = usePathname();
  const items = [
    { key: 'image', label: '이미지' },
    { key: 'text', label: '텍스트' },
  ] as const;
  return (
    <>
      {items.map((it) => {
        const active = pathname === '/' && kind === it.key;
        return (
          <button
            key={it.key}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              setKind(it.key);
              if (pathname !== '/') router.push('/');
              window.scrollTo({ top: 0 });
            }}
            className={cn(
              'h-9 rounded-full px-2.5 text-body-500 text-gr-100 transition-opacity hover:opacity-85 md:px-3',
              active && 'font-semibold',
            )}
          >
            {it.label}
          </button>
        );
      })}
    </>
  );
}
