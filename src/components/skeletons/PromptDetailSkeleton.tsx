// 상세 모달·상세 페이지의 자리표시. 실제 배치와 같다:
// PC 왼쪽 사진(4:3) + 오른쪽 340px 글 영역 / 휴대폰 위 사진 + 아래 글.
export default function PromptDetailSkeleton() {
  return (
    <div aria-hidden className="grid md:grid-cols-[minmax(0,1fr)_340px]">
      <div className="skeleton aspect-[4/3] w-full" />
      <div className="flex flex-col gap-4 p-5 md:p-6">
        <div className="skeleton h-7 w-2/3 rounded" />
        <div className="skeleton h-4 w-1/3 rounded" />
        <div className="skeleton min-h-[160px] w-full flex-1 rounded-xl" />
        <div className="flex gap-2">
          <div className="skeleton h-12 w-12 rounded-md" />
          <div className="skeleton h-12 flex-1 rounded-md" />
        </div>
      </div>
    </div>
  );
}
