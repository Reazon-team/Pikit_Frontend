'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { UserRound } from 'lucide-react';
import TextField from '@/components/ui/TextField';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import EmptyState, { primaryButtonClass } from '@/components/common/EmptyState';
import { accountApi } from '@/lib/api';
import { FEATURE_QA } from '@/lib/config';
import { MSG, NICKNAME_MAX, PASSWORD_RE } from '@/lib/validation';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useToastStore } from '@/stores/toastStore';
import { useMounted } from '@/hooks/useMounted';

// 계정 설정 (기획서 12장): 닉네임 / 이메일(보기만) / 비밀번호 변경 / 회원 탈퇴
export default function SettingsPage() {
  const mounted = useMounted();
  const { isAuthenticated, user } = useAuthStore();
  const openLoginModal = useUIStore((s) => s.openLoginModal);

  if (!mounted) return null;
  if (!isAuthenticated || !user)
    return (
      <EmptyState
        icon={<UserRound size={24} />}
        title="로그인하면 계정 설정을 볼 수 있어요"
        action={
          <button type="button" onClick={() => openLoginModal()} className={primaryButtonClass}>
            로그인
          </button>
        }
      />
    );

  return (
    <div className="mx-auto max-w-[640px] px-4 pb-24 pt-8 md:px-6 md:pt-12">
      <h1 className="text-heading-md text-gr-100 md:text-heading-lg">계정 설정</h1>
      <p className="mt-1 text-body-400 text-gr-200">
        <span className="font-semibold text-gr-100">{user.nickname}</span> 님 · {user.username}
      </p>

      <div className="mt-8 flex flex-col gap-4">
        <NicknameSection current={user.nickname} />
        <Section title="이메일">
          <TextField value={user.username} disabled readOnly aria-label="이메일" hint="이메일은 로그인 아이디라 바꿀 수 없어요." />
        </Section>
        <PasswordSection />
        <WithdrawSection />
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line-100 p-5 md:p-6">
      <h2 className="mb-4 text-body-600 text-gr-100">{title}</h2>
      {children}
    </section>
  );
}

const saveButton =
  'h-12 shrink-0 rounded-md bg-primary px-5 text-caption-lg-500 text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gr-400';

function NicknameSection({ current }: { current: string }) {
  const [value, setValue] = useState(current);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const setNickname = useAuthStore((s) => s.setNickname);
  const showToast = useToastStore((s) => s.show);
  useEffect(() => setValue(current), [current]);

  const changed = value.trim() !== current && value.trim() !== '';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return setError(MSG.nickname);
    setSaving(true);
    try {
      const r = await accountApi.updateNickname(value.trim());
      setNickname(r.nickname);
      showToast('닉네임을 변경했어요');
    } catch (err) {
      setError(err instanceof Error ? err.message : '변경하지 못했어요.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Section title="닉네임">
      <form onSubmit={submit} className="flex items-start gap-2">
        <TextField
          className="flex-1"
          aria-label="닉네임"
          value={value}
          maxLength={NICKNAME_MAX}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          error={error}
          hint={`${value.length}/${NICKNAME_MAX}자`}
        />
        <button type="submit" disabled={!changed || saving} className={saveButton}>
          저장
        </button>
      </form>
    </Section>
  );
}

function PasswordSection() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const showToast = useToastStore((s) => s.show);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!current) errs.current = '현재 비밀번호를 입력해주세요.';
    if (!PASSWORD_RE.test(next)) errs.next = MSG.password;
    else if (next === current) errs.next = '새 비밀번호가 현재 비밀번호와 같아요.';
    if (next !== confirm) errs.confirm = MSG.passwordMismatch;
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await accountApi.updatePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      showToast('비밀번호를 변경했어요');
    } catch (err) {
      setErrors({ current: err instanceof Error ? err.message : '변경하지 못했어요.' });
    } finally {
      setSaving(false);
    }
  };

  const clear = (k: string) => setErrors((e) => ({ ...e, [k]: '' }));

  return (
    <Section title="비밀번호 변경">
      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <TextField type="password" placeholder="현재 비밀번호" autoComplete="current-password" value={current}
          onChange={(e) => (setCurrent(e.target.value), clear('current'))} error={errors.current} />
        <TextField type="password" placeholder="새 비밀번호" autoComplete="new-password" value={next}
          onChange={(e) => (setNext(e.target.value), clear('next'))} error={errors.next} hint="영문, 숫자, 특수문자 포함 8자 이상" />
        <TextField type="password" placeholder="새 비밀번호 확인" autoComplete="new-password" value={confirm}
          onChange={(e) => (setConfirm(e.target.value), clear('confirm'))} error={errors.confirm} />
        <button type="submit" disabled={saving || !current || !next || !confirm} className={`${saveButton} mt-1 w-full`}>
          비밀번호 변경
        </button>
      </form>
    </Section>
  );
}

function WithdrawSection() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const showToast = useToastStore((s) => s.show);
  const router = useRouter();
  const what = FEATURE_QA ? '북마크와 작성한 질문·답변이' : '북마크가';

  const withdraw = async () => {
    setLoading(true);
    try {
      await accountApi.withdraw();
      clearAuth();
      showToast('탈퇴했어요. 그동안 이용해 주셔서 고마워요.');
      router.push('/');
    } catch {
      showToast('탈퇴하지 못했어요. 잠시 뒤 다시 시도해 주세요.', 'error');
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <section className="flex flex-col gap-3 px-1 pt-4 sm:flex-row sm:items-center sm:justify-between">
      <h2 className="text-body-600 text-gr-100">회원 탈퇴</h2>
      <button type="button" onClick={() => setOpen(true)} className="self-start text-caption-lg-500 text-danger hover:underline sm:self-auto">
        탈퇴하기
      </button>
      <ConfirmDialog
        open={open}
        title="정말 탈퇴할까요?"
        description={`${what} 모두 삭제되고 되돌릴 수 없어요.`}
        confirmLabel="탈퇴하기"
        danger
        loading={loading}
        onConfirm={withdraw}
        onCancel={() => setOpen(false)}
      />
    </section>
  );
}
