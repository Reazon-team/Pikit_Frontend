// 서버가 느릴 때 빈 화면 대신 보여 주는 자리표시 카드. 실제 카드와 크기가 같다.
export default function PromptCardSkeleton() {
  return (
    <div aria-hidden className="overflow-hidden rounded-xl border border-line-100">
      <div className="skeleton aspect-[4/3] w-full" />
      <div className="px-3 py-3">
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton mt-1.5 h-4 w-16 rounded" />
      </div>
    </div>
  );
}

export function PromptGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <PromptCardSkeleton key={i} />
      ))}
    </div>
  );
}
