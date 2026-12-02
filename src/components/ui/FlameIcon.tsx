// 채워진 불꽃 아이콘 (안쪽 작은 불꽃은 비워서 바탕색이 보인다). 색은 글자색(currentColor)을 따른다.
export default function FlameIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M13 1c.6 3.2-1 5.2-2.5 7-.9-.9-1.3-2-1.2-3.2C6.8 7 5 9.9 5 13.6a7 7 0 0 0 14 0c0-3.2-1.4-5.6-3-7.2-.1 1.3-.6 2.3-1.4 3C15 6 14.4 3.2 13 1Zm-1 20a3 3 0 0 1-3-3c0-1.7 1.1-2.9 2.1-4 .1 1 .5 1.6 1.1 2 .2-1.3.9-2.5 1.9-3.4.5 1.2.9 2.4.9 3.6 0 2.6-1.4 4.8-3 4.8Z"
      />
    </svg>
  );
}
