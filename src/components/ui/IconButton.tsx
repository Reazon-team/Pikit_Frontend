import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

// 아이콘만 있는 동그란 버튼 (DESIGN_SYSTEM.md 3.2). 크기는 36px 하나.
// variant: ghost(배경 없음, 표·툴바) / outline(얇은 테두리, 넘기기 화살표) / float(사진 위 흰 버튼)
// label 은 화면에 안 보이지만 꼭 넣는다(읽어 주기·마우스 올렸을 때 설명).
export type IconButtonVariant = 'ghost' | 'outline' | 'float';

const VARIANT: Record<IconButtonVariant, string> = {
  ghost: 'text-gr-300 hover:bg-bg-300 hover:text-gr-100',
  outline: 'border border-line-100 bg-bg-100 text-gr-200 hover:border-gr-400 hover:text-gr-100',
  float: 'bg-white/55 text-ink shadow-[0_2px_8px_rgba(0,0,0,.12)] backdrop-blur-md hover:scale-105 hover:bg-white/80 active:scale-95',
};

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: IconButtonVariant;
  /** 켜진 상태(북마크됨 등): 주황 */
  active?: boolean;
  danger?: boolean;
}

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, variant = 'ghost', active, danger, className, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        VARIANT[variant],
        danger && 'hover:text-danger',
        active && 'bg-primary text-white hover:bg-primary hover:text-white',
        className,
      )}
      {...props}
    />
  ),
);
IconButton.displayName = 'IconButton';

export default IconButton;
