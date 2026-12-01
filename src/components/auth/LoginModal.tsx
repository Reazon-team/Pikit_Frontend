'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Modal from '@/components/common/Modal';
import TextField from '@/components/ui/TextField';
import { authApi } from '@/lib/api';
import { EMAIL_RE, MSG, NICKNAME_MAX, PASSWORD_RE } from '@/lib/validation';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';

type Errors = Partial<Record<'nickname' | 'email' | 'password' | 'passwordConfirm' | 'form', string | true>>;

// 로그인과 회원가입을 한 모달에서. 하단 링크로 화면만 바뀐다. (기획서 9장)
export default function LoginModal() {
  const { isLoginModalOpen, authView, setAuthView, closeLoginModal } = useUIStore();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const isSignup = authView === 'signup';

  // 열 때마다, 화면을 바꿀 때마다 오류를 지운다.
  useEffect(() => {
    setErrors({});
    setPassword('');
    setPasswordConfirm('');
  }, [authView, isLoginModalOpen]);

  const clear = (key: keyof Errors) => setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));

  const finish = (res: Awaited<ReturnType<typeof authApi.login>>) => {
    setAuth(res);
    closeLoginModal();
    // 북마크 여부 등 로그인 상태에 따라 달라지는 내용을 다시 받는다.
    window.location.reload();
  };

  const submitLogin = async () => {
    if (!email || !password) {
      setErrors({ email: true, password: true, form: MSG.emailPassword });
      return;
    }
    setLoading(true);
    try {
      finish(await authApi.login({ username: email, password }));
    } catch {
      setErrors({ email: true, password: true, form: MSG.loginFailed });
    } finally {
      setLoading(false);
    }
  };

  const submitSignup = async () => {
    const next: Errors = {};
    if (!nickname.trim()) next.nickname = MSG.nickname;
    if (!EMAIL_RE.test(email)) next.email = MSG.email;
    if (!PASSWORD_RE.test(password)) next.password = MSG.password;
    if (password !== passwordConfirm) next.passwordConfirm = MSG.passwordMismatch;
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      finish(await authApi.signup({ username: email, password, nickname: nickname.trim() }));
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : '회원가입에 실패했습니다.' });
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSignup) submitSignup();
    else submitLogin();
  };

  return (
    <Modal open={isLoginModalOpen} onClose={closeLoginModal} className="max-w-[420px] overflow-y-auto" labelledBy="auth-title">
      <div className="px-6 pb-6 pt-10 md:px-8 md:pb-8">
        <h2 id="auth-title" className="text-center text-heading-lg text-gr-100">
          {isSignup ? '회원가입' : '로그인'}
        </h2>

        <form onSubmit={onSubmit} noValidate className="mt-7 flex flex-col gap-3">
          {isSignup && (
            <TextField
              placeholder="닉네임"
              autoComplete="nickname"
              maxLength={NICKNAME_MAX}
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                clear('nickname');
              }}
              error={errors.nickname}
            />
          )}
          <TextField
            type="email"
            placeholder="이메일"
            autoComplete={isSignup ? 'email' : 'username'}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clear('email');
              clear('password');
            }}
            error={errors.email}
          />
          <TextField
            type="password"
            placeholder="비밀번호"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clear('password');
              clear('email');
            }}
            error={errors.password}
            hint={isSignup ? '영문, 숫자, 특수문자 포함 8자 이상' : undefined}
          />
          {isSignup && (
            <TextField
              type="password"
              placeholder="비밀번호 확인"
              autoComplete="new-password"
              value={passwordConfirm}
              onChange={(e) => {
                setPasswordConfirm(e.target.value);
                clear('passwordConfirm');
              }}
              error={errors.passwordConfirm}
            />
          )}

          {errors.form && <p className="text-caption-lg-400 text-danger">{errors.form}</p>}

          {!isSignup && (
            <div className="-mt-1 flex justify-end">
              <button type="button" className="text-caption-lg-400 text-gr-200 hover:text-gr-100">
                비밀번호 찾기
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 h-12 w-full rounded-md bg-primary text-body-600 text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? '잠시만요…' : isSignup ? '가입하기' : '로그인'}
          </button>
        </form>

        <p className="mt-6 text-center text-caption-lg-400 text-gr-200">
          {isSignup ? '이미 회원이신가요?' : '아직 피킷 회원이 아니신가요?'}{' '}
          <button
            type="button"
            onClick={() => setAuthView(isSignup ? 'login' : 'signup')}
            className="text-caption-lg-500 font-semibold text-gr-100 underline-offset-2 hover:underline"
          >
            {isSignup ? '로그인' : '회원가입'}
          </button>
        </p>
      </div>
    </Modal>
  );
}
