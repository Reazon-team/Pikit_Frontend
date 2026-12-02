import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

// 버튼 (DESIGN_SYSTEM.md 3.1)
// variant: primary(주황, 화면에서 가장 중요한 동작 1개) / secondary(얇은 테두리) / ghost(글자만)
// size: sm 36px(헤더·툴바) / md 40px / lg 48px(창 아래 큰 버튼)
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:opacity-90',
  secondary: 'border border-line-100 bg-bg-100 text-gr-100 hover:border-gr-400',
  ghost: 'text-gr-200 hover:bg-bg-300 hover:text-gr-100',
  danger: 'bg-danger text-white hover:opacity-90',
};

const SIZE: Record<ButtonSize, string> = {
  sm: 'h-9 gap-1 px-3 text-caption-lg-500',
  md: 'h-10 gap-1.5 px-4 text-caption-lg-500',
  lg: 'h-12 gap-2 px-5 text-body-600',
};

// <Link> 처럼 button 이 아닌 곳에도 같은 모양을 입힐 때
export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) {
  return cn(
    'inline-flex shrink-0 items-center justify-center rounded-md transition-[opacity,background-color,border-color,color] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
    VARIANT[variant],
    SIZE[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className, type = 'button', ...props }, ref) => (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...props} />
  ),
);
Button.displayName = 'Button';

export default Button;
