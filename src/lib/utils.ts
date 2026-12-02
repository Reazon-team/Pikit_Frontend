import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// 우리 글자 스타일(text-heading-md 등)은 "글자 크기"라고 알려 준다.
// 알려 주지 않으면 text-gr-100 같은 글자 색과 겹친다고 보고 지워 버린다.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'heading-xl',
            'heading-lg',
            'heading-md',
            'heading-s',
            'body-600',
            'body-500',
            'body-400',
            'caption-lg-500',
            'caption-lg-400',
            'caption',
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 서버에 겹겹이 저장된 HTML 문자(&amp;amp;#39; 등)를 원래 글자로. 보여 줄 때와 복사할 때 쓴다.
export function decodeEntities(input: string): string {
  let s = input;
  for (let i = 0; i < 5 && /&(amp|lt|gt|quot|#39|#x27|apos);/.test(s); i++) {
    s = s
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&(#39|#x27|apos);/g, "'");
  }
  return s;
}
