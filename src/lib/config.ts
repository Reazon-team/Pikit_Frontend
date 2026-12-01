// 기능 스위치. .env.local 에서 켜고 끈다.

// 질문해요: 1차 출시에서는 숨긴다. 'true' 로 바꾸면 메뉴·검색·주소가 다시 열린다.
export const FEATURE_QA = process.env.NEXT_PUBLIC_FEATURE_QA === 'true';

// 가짜 데이터 모드: 서버 없이 화면을 확인할 때 쓴다. (로컬 전용)
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

export const CHATGPT_URL = 'https://chatgpt.com/';
