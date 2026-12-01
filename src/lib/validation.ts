// 회원가입·계정 설정에서 같이 쓰는 입력 규칙. 오류 문구는 기존 사이트와 같다.

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_RE = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}\[\]|\\:;"'<>,.?/-]).{8,}$/;

export const MSG = {
  emailPassword: '이메일과 비밀번호를 입력해주세요.',
  email: '올바른 이메일 형식을 입력해주세요.',
  password: '비밀번호는 영문, 숫자, 특수문자를 포함하여 8자 이상이어야 합니다.',
  passwordMismatch: '비밀번호가 일치하지 않습니다.',
  nickname: '닉네임을 입력해주세요.',
  loginFailed: '이메일 또는 비밀번호가 일치하지 않습니다.',
};

export const NICKNAME_MAX = 20;
