"use client";

import { useOpenDetail } from '@/hooks/useOpenDetail';
import { useEffect, useRef, useState } from "react";
import { FileText, Search, X } from "lucide-react";
import { promptApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { useScrollLock } from "@/components/common/Modal";
import { useUIStore } from "@/stores/uiStore";
import { PromptStats } from "@/components/cards/PromptCard";
import type { PromptListItem } from "@/types";

// 통합 검색 (기획서 6.3). 지금은 프롬프트만 찾는다.
// 질문해요를 켜면(FEATURE_QA) 여기에 "질문해요" 묶음을 더한다.
export default function SearchOverlay() {
  const open = useUIStore((s) => s.isSearchOpen);
  const close = useUIStore((s) => s.closeSearch);
  const openDetail = useOpenDetail();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PromptListItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounced = useDebounce(query.trim(), 250);

  useScrollLock(open);

  // 열릴 때: 입력칸에 바로 커서. 입력 전에는 입력칸만 보인다
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setResults(null);
    setActive(0);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!debounced) {
      setResults(null);
      return;
    }
    let alive = true;
    setLoading(true);
    promptApi
      .search(debounced, 0, 8)
      .then((r) => alive && setResults(r.content))
      .catch(() => alive && setResults([]))
      .finally(() => alive && setLoading(false));
    setActive(0);
    return () => {
      alive = false;
    };
  }, [debounced]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  const hasQuery = !!query.trim();
  const list = hasQuery ? (results ?? []) : [];

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, list.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && list[active]) {
      e.preventDefault();
      openDetail(list[active].id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/35 backdrop-blur-[2px] animate-[fade-in_.12s_ease-out]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="mx-auto mt-0 w-full max-w-[720px] animate-[pop-in_.16s_ease-out] md:mt-[72px] md:px-6">
        <div className="overflow-hidden bg-bg-100 shadow-2xl md:rounded-[20px]">
          {/* 입력칸 */}
          <div
            className={cn(
              "flex items-center gap-3 px-4 md:px-5",
              hasQuery && "border-b border-line-100",
            )}
          >
            <Search size={22} className="shrink-0 text-gr-300" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onInputKey}
              placeholder="어떤 프롬프트를 찾으세요?"
              aria-label="프롬프트 검색"
              className="h-16 min-w-0 flex-1 bg-transparent text-heading-s font-medium text-gr-100 outline-none placeholder:font-normal placeholder:text-gr-300"
            />
            <button
              type="button"
              onClick={close}
              aria-label="검색 닫기"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gr-200 hover:bg-bg-300 hover:text-gr-100"
            >
              <X size={20} />
            </button>
          </div>

          {/* 결과: 입력한 뒤에만 */}
          {hasQuery && (
            <div className="max-h-[calc(100dvh-64px)] overflow-y-auto p-2 md:max-h-[60vh] md:p-3">
              <p className="px-3 pb-1 pt-2 text-caption-lg-500 text-gr-300">
                프롬프트
              </p>

              {loading && results === null ? (
                <ResultSkeleton />
              ) : list.length === 0 ? (
                <p className="px-3 py-10 text-center text-body-400 text-gr-200">찾는 프롬프트가 없어요</p>
              ) : (
                <ul role="listbox">
                  {list.map((p, i) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={i === active}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => openDetail(p.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                          i === active ? "bg-bg-200" : "hover:bg-bg-200",
                        )}
                      >
                        {p.type === "text" && !p.afterImageUrl ? (
                          <span className="flex h-10 w-[54px] shrink-0 items-center justify-center rounded-md border border-line-100 bg-bg-200 text-gr-300">
                            <FileText size={16} />
                          </span>
                        ) : (
                          <img
                            src={p.afterImageUrl}
                            alt=""
                            className="h-10 w-[54px] shrink-0 rounded-md bg-bg-300 object-cover"
                          />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-body-500 text-gr-100">
                            <Highlight text={p.title} query={query.trim()} />
                          </span>
                          <PromptStats
                            copyCount={p.copyCount}
                            viewCount={p.viewCount}
                            className="mt-0.5"
                          />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {hasQuery && (
            <div className="hidden items-center gap-4 border-t border-line-100 px-5 py-2.5 text-caption text-gr-300 md:flex">
              <span>
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> 이동
              </span>
              <span>
                <Kbd>Enter</Kbd> 열기
              </span>
              <span>
                <Kbd>Esc</Kbd> 닫기
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-semibold text-primary">
        {text.slice(i, i + query.length)}
      </mark>
      {text.slice(i + query.length)}
    </>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="mr-1 inline-flex min-w-[20px] items-center justify-center rounded border border-line-100 bg-bg-200 px-1 font-sans text-[11px] text-gr-200">
      {children}
    </kbd>
  );
}

function ResultSkeleton() {
  return (
    <div className="flex flex-col">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-2.5">
          <div className="skeleton h-14 w-[42px] rounded-md" />
          <div className="flex-1">
            <div className="skeleton h-4 w-1/2 rounded" />
            <div className="skeleton mt-2 h-3 w-16 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
