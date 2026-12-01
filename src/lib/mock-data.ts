// 가짜 데이터 모드(NEXT_PUBLIC_USE_MOCK=true)에서만 쓰는 서버 흉내.
// 실제 서버 주소 대신 이 파일이 응답한다. 상태는 탭을 닫기 전까지 sessionStorage 에 남는다.

import type {
  AuthResponse,
  PageResponse,
  PromptAdminItem,
  PromptDetail,
  PromptListItem,
} from '@/types';

interface MockPrompt {
  id: number;
  title: string;
  promptText: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  copyCount: number;
  bookmarkCount: number;
  visible: boolean;
  createdAt: string;
  category: string;
}

interface MockState {
  prompts: MockPrompt[];
  bookmarks: number[];
  nextId: number;
}

const TITLES = [
  '원피스 캐릭터 스타일',
  '나루토 닌자 스타일',
  '명탐정 코난 그림체',
  '블리치 사신 스타일',
  '지브리풍 가족사진',
  '롤 스플래시 아트',
  '오버워치 영웅 포스터',
  '사이버펑크 네온 초상화',
  '수채화 웨딩 일러스트',
  '픽셀 아트 캐릭터',
  '수묵화 초상',
  '유화 초상화',
];

const PROMPT_BODY = (style: string) =>
  `Transform the uploaded photo into ${style}. Keep the person's face, hairstyle and pose exactly the same so they are clearly recognizable.

- Composition: same framing as the original photo, centered subject
- Lighting: soft key light from the upper left, gentle rim light
- Background: redraw the background in the same style, keep it simple
- Colors: rich but natural, no oversaturation
- Details: clean line art, consistent shading, no extra people

Do not add text, logos or watermarks. Output a single image in 3:4 portrait ratio.`;

const STYLES = [
  'the art style of a classic pirate adventure anime',
  'the art style of a ninja action anime',
  'the art style of a detective anime from the 90s',
  'the art style of a shinigami action anime',
  'a warm hand-drawn Studio Ghibli style family illustration',
  'a dramatic fantasy game splash art',
  'a bold hero shooter game poster',
  'a cyberpunk portrait with neon lights and rain',
  'a soft watercolor wedding illustration',
  'a 16-bit pixel art character',
  'a traditional East Asian ink wash portrait',
  'a classical oil painting portrait',
];

// 예시 프롬프트마다 주제 하나씩 (src/lib/categories.ts 의 key)
const CATEGORY_OF = ['character', 'profile', 'character', 'character', 'family', 'character', 'profile', 'profile', 'couple', 'kids', 'profile', 'pet'];

const COPY_COUNTS = [672, 552, 455, 391, 1204, 318, 207, 846, 133, 96, 58, 21];

function initialState(): MockState {
  const now = Date.now();
  return {
    prompts: TITLES.map((title, i) => ({
      id: i + 1,
      title,
      promptText: PROMPT_BODY(STYLES[i]),
      beforeImageUrl: `/dummy/before-${i + 1}.svg`,
      afterImageUrl: `/dummy/after-${i + 1}.svg`,
      copyCount: COPY_COUNTS[i],
      bookmarkCount: Math.round(COPY_COUNTS[i] / 9),
      visible: true,
      createdAt: new Date(now - i * 86400000 * 2).toISOString(),
      category: CATEGORY_OF[i],
    })),
    bookmarks: [5, 8],
    nextId: TITLES.length + 1,
  };
}

const STORAGE_KEY = 'pikit-mock-v3';

function load(): MockState {
  if (typeof window === 'undefined') return initialState();
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as MockState;
  } catch {
    /* 무시 */
  }
  return initialState();
}

function save(state: MockState) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 무시 */
  }
}

function isLoggedIn(options: RequestInit): boolean {
  return new Headers(options.headers).has('Authorization');
}

function toListItem(p: MockPrompt, state: MockState, loggedIn: boolean): PromptListItem {
  return {
    id: p.id,
    title: p.title,
    description: null,
    beforeImageUrl: p.beforeImageUrl,
    afterImageUrl: p.afterImageUrl,
    aiModel: null,
    copyCount: p.copyCount,
    likeCount: 0,
    bookmarkCount: p.bookmarkCount,
    viewCount: p.copyCount * 7 + 40,
    author: { userId: 1, nickname: 'pikit' },
    createdAt: p.createdAt,
    isLiked: false,
    isBookmarked: loggedIn && state.bookmarks.includes(p.id),
  };
}

function toAdmin(p: MockPrompt): PromptAdminItem {
  return {
    id: p.id,
    title: p.title,
    beforeImageUrl: p.beforeImageUrl,
    afterImageUrl: p.afterImageUrl,
    promptText: p.promptText,
    visible: p.visible,
    copyCount: p.copyCount,
    createdAt: p.createdAt,
    category: p.category,
  };
}

function paginate<T>(items: T[], page: number, size: number): PageResponse<T> {
  const start = page * size;
  return {
    content: items.slice(start, start + size),
    page,
    size,
    totalElements: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / size)),
  };
}

function sortPrompts(list: MockPrompt[], sort: string | null) {
  const copy = [...list];
  if (sort === 'popular') copy.sort((a, b) => b.copyCount - a.copyCount);
  else copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return copy;
}

function authResponse(email: string, nickname?: string): AuthResponse {
  return {
    accessToken: 'mock-access',
    refreshToken: 'mock-refresh',
    userId: 1,
    username: email,
    nickname: nickname || email.split('@')[0],
    isAdmin: email.startsWith('admin'),
  };
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function mockRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // 로딩 화면(자리표시 카드)이 보이도록 살짝 기다린다.
  await delay(450);

  const method = (options.method || 'GET').toUpperCase();
  const url = new URL(endpoint, 'http://mock');
  const path = url.pathname;
  const q = url.searchParams;
  const body = typeof options.body === 'string' ? JSON.parse(options.body) : null;
  const loggedIn = isLoggedIn(options);
  const state = load();
  const visible = state.prompts.filter((p) => p.visible);
  const item = (p: MockPrompt) => toListItem(p, state, loggedIn);
  const find = (id: number) => {
    const p = state.prompts.find((x) => x.id === id);
    if (!p) throw new Error('프롬프트를 찾을 수 없습니다.');
    return p;
  };
  const done = <R>(value: R): T => {
    save(state);
    return value as unknown as T;
  };
  const page = Number(q.get('page') ?? 0);
  const size = (fallback: number) => Number(q.get('size') ?? fallback);

  // ── 인증 ──
  if (path === '/api/auth/login' && method === 'POST') {
    if (!body?.username || !body?.password) throw new Error('이메일과 비밀번호를 입력해주세요.');
    return done(authResponse(body.username));
  }
  if (path === '/api/auth/signup' && method === 'POST') {
    return done(authResponse(body.username, body.nickname));
  }
  if (path === '/api/auth/logout') return done(null);

  // ── 계정 ──
  if (path === '/api/users/me/nickname' && method === 'PATCH') return done({ nickname: body.nickname });
  if (path === '/api/users/me/password' && method === 'PATCH') {
    if (body.currentPassword === body.newPassword) throw new Error('새 비밀번호가 현재 비밀번호와 같아요.');
    return done(null);
  }
  if (path === '/api/users/me' && method === 'DELETE') {
    state.bookmarks = [];
    return done(null);
  }
  if (path === '/api/users/me/bookmarks') {
    const list = state.bookmarks
      .map((id) => visible.find((p) => p.id === id))
      .filter((p): p is MockPrompt => !!p)
      .map(item);
    return done(paginate(list, page, size(16)));
  }

  // ── 프롬프트 ──
  if (path === '/api/prompts' && method === 'GET') {
    const cat = q.get('category');
    const list = cat ? visible.filter((p) => p.category === cat) : visible;
    return done(paginate(sortPrompts(list, q.get('sort')).map(item), page, size(16)));
  }
  if (path === '/api/prompts/popular') {
    const limit = Number(q.get('limit') ?? 10);
    return done(sortPrompts(visible, 'popular').slice(0, limit).map(item));
  }
  if (path === '/api/prompts/suggest' || path === '/api/prompts/search') {
    const kw = (q.get('q') ?? '').toLowerCase();
    const hits = visible.filter((p) => p.title.toLowerCase().includes(kw));
    if (path.endsWith('suggest')) return done(hits.map((p) => ({ id: p.id, title: p.title })));
    return done(paginate(hits.map(item), page, size(16)));
  }
  const promptMatch = path.match(/^\/api\/prompts\/(\d+)(?:\/(copy|bookmark|like))?$/);
  if (promptMatch) {
    const p = find(Number(promptMatch[1]));
    const action = promptMatch[2];
    if (!action) {
      const detail: PromptDetail = {
        ...item(p),
        promptText: p.promptText,
        instagramUrl: null,
        viewCount: p.copyCount * 7 + 40,
        updatedAt: p.createdAt,
      };
      return done(detail);
    }
    if (action === 'copy') {
      p.copyCount += 1;
      return done({ copyCount: p.copyCount });
    }
    if (action === 'bookmark') {
      if (!loggedIn) throw new Error('로그인이 필요합니다.');
      const on = !state.bookmarks.includes(p.id);
      state.bookmarks = on ? [p.id, ...state.bookmarks] : state.bookmarks.filter((x) => x !== p.id);
      p.bookmarkCount += on ? 1 : -1;
      return done({ bookmarked: on, count: p.bookmarkCount });
    }
    return done({ liked: false, count: 0 });
  }

  // ── 관리자 ──
  if (path === '/api/admin/prompts' && method === 'GET') {
    return done(paginate(sortPrompts(state.prompts, 'latest').map(toAdmin), page, size(20)));
  }
  if (path === '/api/admin/prompts' && method === 'POST') {
    const p: MockPrompt = {
      id: state.nextId++,
      title: body.title,
      promptText: body.promptText,
      beforeImageUrl: body.beforeImageUrl,
      afterImageUrl: body.afterImageUrl,
      visible: body.visible,
      copyCount: 0,
      bookmarkCount: 0,
      createdAt: new Date().toISOString(),
      category: body.category ?? 'profile',
    };
    state.prompts.unshift(p);
    return done(toAdmin(p));
  }
  const adminMatch = path.match(/^\/api\/admin\/prompts\/(\d+)(?:\/(visibility))?$/);
  if (adminMatch) {
    const id = Number(adminMatch[1]);
    if (method === 'DELETE') {
      state.prompts = state.prompts.filter((p) => p.id !== id);
      state.bookmarks = state.bookmarks.filter((x) => x !== id);
      return done(null);
    }
    const p = find(id);
    if (adminMatch[2] === 'visibility') {
      p.visible = !p.visible;
      return done(toAdmin(p));
    }
    Object.assign(p, {
      title: body.title,
      promptText: body.promptText,
      beforeImageUrl: body.beforeImageUrl,
      afterImageUrl: body.afterImageUrl,
      visible: body.visible,
      category: body.category ?? p.category,
    });
    return done(toAdmin(p));
  }
  if ((path === '/api/admin/upload' || path === '/api/upload') && options.body instanceof FormData) {
    const file = options.body.get('file');
    if (!(file instanceof File)) throw new Error('파일이 없습니다.');
    return done({ url: await readFileAsDataUrl(file) });
  }

  // ── 질문해요 (숨김 중) ──
  if (path.startsWith('/api/questions')) return done(paginate([], 0, 12));

  throw new Error(`가짜 데이터에 없는 요청입니다: ${method} ${path}`);
}
