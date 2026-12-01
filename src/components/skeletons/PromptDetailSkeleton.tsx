// 상세 모달·상세 페이지의 자리표시. 실제 배치(PC 좌우 2단 / 휴대폰 위아래)와 같다.
export default function PromptDetailSkeleton() {
  return (
    <div aria-hidden className="grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="skeleton aspect-[3/4] w-full md:aspect-auto md:min-h-[560px]" />
      <div className="flex flex-col gap-4 p-5 md:p-7">
        <div className="skeleton h-7 w-2/3 rounded" />
        <div className="skeleton h-[260px] w-full rounded-xl" />
        <div className="mt-auto flex gap-2">
          <div className="skeleton h-12 w-12 rounded-md" />
          <div className="skeleton h-12 flex-1 rounded-md" />
        </div>
      </div>
    </div>
  );
}
