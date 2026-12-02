// 서버가 느릴 때 빈 화면 대신 보여 주는 자리표시 카드. 실제 카드와 크기가 같다.
export default function PromptCardSkeleton() {
  return (
    <div aria-hidden>
      <div className="skeleton aspect-[4/3] w-full rounded-xl" />
      <div className="skeleton mt-3 h-6 w-3/4 rounded" />
      <div className="skeleton mt-2 h-4 w-24 rounded" />
    </div>
  );
}

export function PromptGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-10">
      {Array.from({ length: count }).map((_, i) => (
        <PromptCardSkeleton key={i} />
      ))}
    </div>
  );
}
