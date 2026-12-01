'use client';

import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  /** 문자열이면 아래에 문구까지, true 면 빨간 테두리만 */
  error?: string | boolean | null;
  hint?: string;
}

// 입력칸 하나. 높이 48px, 오류가 나면 빨간 테두리와 아래 문구. 비밀번호는 👁 보기 버튼.
const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, type = 'text', className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="text-caption-lg-500 text-gr-100">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={isPassword && show ? 'text' : type}
          aria-invalid={!!error}
          className={cn(
            'h-12 w-full rounded-md border bg-bg-100 px-4 text-body-400 text-gr-100 outline-none transition-colors placeholder:text-gr-300 disabled:bg-bg-200 disabled:text-gr-200',
            isPassword && 'pr-12',
            error ? 'border-danger' : 'border-line-100 hover:border-gr-400 focus:border-primary',
          )}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? '비밀번호 숨기기' : '비밀번호 보기'}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-gr-300 hover:text-gr-100"
          >
            {show ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
        )}
      </div>
      {typeof error === 'string' && error ? (
        <p className="text-caption-lg-400 text-danger">{error}</p>
      ) : hint ? (
        <p className="text-caption-lg-400 text-gr-300">{hint}</p>
      ) : null}
    </div>
  );
});

export default TextField;
