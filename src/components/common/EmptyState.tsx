import type { ReactNode } from 'react';

// 빈 상태·로그인 필요·권한 없음 안내를 같은 모양으로
export default function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-24 text-center">
      {icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-bg-300 text-gr-300">{icon}</div>
      )}
      <p className="text-heading-s text-gr-100">{title}</p>
      {description && <p className="mt-1.5 text-caption-lg-400 text-gr-200">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export const primaryButtonClass =
  'inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-caption-lg-500 text-white transition-opacity hover:opacity-90';
