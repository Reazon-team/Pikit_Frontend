// 가짜 데이터 모드(NEXT_PUBLIC_USE_MOCK=true)에서만 쓰는 서버 흉내.
// 실제 서버 주소 대신 이 파일이 응답한다. 상태는 탭을 닫기 전까지 sessionStorage 에 남는다.

import { ALL_CATEGORY, CATEGORIES, TEXT_CATEGORIES } from '@/lib/categories';
import type {
  AuthResponse,
  PageResponse,
  PromptAdminItem,
  PromptDetail,
  PromptListItem,
} from '@/types';
import { REAL_PROMPTS } from './mock-real-seed';

const USE_REAL_SEED = process.env.NEXT_PUBLIC_MOCK_SEED === 'real';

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
  viewCount?: number;
  type?: 'image' | 'text';
}

interface MockState {
  prompts: MockPrompt[];
  bookmarks: number[];
  nextId: number;
  categories?: Record<'image' | 'text', { key: string; label: string }[]>;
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
const CATEGORY_OF = ['character', 'character', 'character', 'character', 'person', 'character', 'etc', 'person', 'person', 'etc', 'person', 'pet'];

const COPY_COUNTS = [672, 552, 455, 391, 1204, 318, 207, 846, 133, 96, 58, 21];

// 텍스트 프롬프트 예시 2개 (화면 확인용, 진짜 데이터 아님)
const SAMPLE_TEXT_PROMPTS = (startId: number): MockPrompt[] => [
  {
    id: startId,
    title: '[예시] 2026 신년 운세 프롬프트',
    promptText: `너는 30년 경력의 명리학 상담가야. 아래 정보를 보고 2026년 한 해 운세를 알려줘.

- 생년월일: (예: 1995년 3월 14일)
- 태어난 시간: (모르면 '모름')
- 성별:

1. 올해 전체 흐름을 한 문장으로 요약
2. 일·돈·연애·건강을 각각 3줄씩
3. 좋은 달과 조심할 달
4. 올해 행운의 색과 숫자

말투는 따뜻하게, 너무 겁주지 말고 현실적인 조언을 섞어줘.`,
    beforeImageUrl: '',
    afterImageUrl: '/dummy/text-1.svg',
    copyCount: 86,
    bookmarkCount: 9,
    viewCount: 412,
    visible: true,
    createdAt: '2026-11-28T09:00:00',
    category: 'fortune',
    type: 'text',
  },
  {
    id: startId + 1,
    title: '[예시] 오늘의 타로 한 장 프롬프트',
    promptText: `너는 친절한 타로 리더야. 내가 고민을 한 줄로 말하면, 메이저 아르카나 22장 중 한 장을 뽑았다고 가정하고 풀이해줘.

고민: (여기에 입력)

- 뽑은 카드 이름과 그림 설명
- 지금 상황에 대한 해석 3줄
- 오늘 바로 해볼 수 있는 행동 1가지

마지막에 한 줄 응원 문장으로 마무리해줘.`,
    beforeImageUrl: '',
    afterImageUrl: '/dummy/text-2.svg',
    copyCount: 41,
    bookmarkCount: 4,
    viewCount: 198,
    visible: true,
    createdAt: '2026-11-30T09:00:00',
    category: 'tarot',
    type: 'text',
  },
];

function initialState(): MockState {
  if (USE_REAL_SEED) {
    const prompts: MockPrompt[] = [...REAL_PROMPTS, ...SAMPLE_TEXT_PROMPTS(1000)];
    return { prompts, bookmarks: [], nextId: Math.max(...prompts.map((p) => p.id)) + 1 };
  }
  const now = Date.now();
  return {
    prompts: [...TITLES.map((title, i): MockPrompt => ({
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
    })), ...SAMPLE_TEXT_PROMPTS(1000)],
    bookmarks: [5, 8],
    nextId: 1000 + 3,
  };
}

const STORAGE_KEY = USE_REAL_SEED ? 'pikit-mock-real-v5' : 'pikit-mock-v7';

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
    // 메인 맨 위 카드에 프롬프트 앞부분을 보여 준다(이미지·텍스트 모두). 길면 끝에 …
    description: p.promptText.length > 160 ? `${p.promptText.slice(0, 160).trimEnd()}…` : p.promptText,
    beforeImageUrl: p.beforeImageUrl,
    afterImageUrl: p.afterImageUrl,
    aiModel: null,
    copyCount: p.copyCount,
    likeCount: 0,
    bookmarkCount: p.bookmarkCount,
    viewCount: p.viewCount ?? p.copyCount * 7 + 40,
    author: { userId: 1, nickname: 'pikit' },
    createdAt: p.createdAt,
    isLiked: false,
    isBookmarked: loggedIn && state.bookmarks.includes(p.id),
    type: p.type ?? 'image',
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
    type: p.type ?? 'image',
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

  // ── 주제(카테고리) ──
  if (!state.categories) {
    const strip = (list: { key: string; label: string }[]) =>
      list.filter((c) => c.key !== ALL_CATEGORY).map(({ key, label }) => ({ key, label }));
    state.categories = { image: strip(CATEGORIES), text: strip(TEXT_CATEGORIES) };
  }
  const cats = state.categories;
  const withCount = (type: 'image' | 'text') =>
    cats[type].map((c) => ({
      ...c,
      count: state.prompts.filter((p) => (p.type ?? 'image') === type && p.category === c.key).length,
    }));
  if (path === '/api/categories' && method === 'GET') {
    const type = (q.get('type') === 'text' ? 'text' : 'image') as 'image' | 'text';
    return done(withCount(type));
  }
  if (path === '/api/admin/categories' && method === 'POST') {
    const type = body.type as 'image' | 'text';
    const label = String(body.label ?? '').trim();
    if (!label) throw new Error('카테고리 이름을 입력해 주세요.');
    if (cats[type].some((c) => c.label === label)) throw new Error('이미 있는 카테고리예요.');
    const created = { key: `c${Date.now().toString(36)}`, label };
    // 「기타」는 늘 맨 뒤
    const etc = cats[type].findIndex((c) => c.key === 'etc');
    if (etc >= 0) cats[type].splice(etc, 0, created);
    else cats[type].push(created);
    return done({ ...created, count: 0 });
  }
  if (path === '/api/admin/categories/order' && method === 'PUT') {
    const type = body.type as 'image' | 'text';
    const keys = body.keys as string[];
    cats[type] = keys.map((k) => cats[type].find((c) => c.key === k)!).filter(Boolean);
    return done(withCount(type));
  }
  const catMatch = path.match(/^\/api\/admin\/categories\/(image|text)\/([^/]+)$/);
  if (catMatch) {
    const type = catMatch[1] as 'image' | 'text';
    const key = catMatch[2];
    const target = cats[type].find((c) => c.key === key);
    if (!target) throw new Error('카테고리를 찾을 수 없어요.');
    if (method === 'PATCH') {
      const label = String(body.label ?? '').trim();
      if (!label) throw new Error('카테고리 이름을 입력해 주세요.');
      if (cats[type].some((c) => c.key !== key && c.label === label)) throw new Error('이미 있는 카테고리예요.');
      target.label = label;
      return done(target);
    }
    if (method === 'DELETE') {
      if (key === 'etc') throw new Error('「기타」는 삭제할 수 없어요.');
      cats[type] = cats[type].filter((c) => c.key !== key);
      // 이 주제의 프롬프트는 「기타」로
      state.prompts.forEach((p) => {
        if ((p.type ?? 'image') === type && p.category === key) p.category = 'etc';
      });
      return done(null);
    }
  }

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
    const type = q.get('type');
    const cats = cat ? cat.split(',') : [];
    let list = cats.length ? visible.filter((p) => cats.includes(p.category)) : visible;
    if (type) list = list.filter((p) => (p.type ?? 'image') === type);
    return done(paginate(sortPrompts(list, q.get('sort')).map(item), page, size(16)));
  }
  if (path === '/api/prompts/popular') {
    const limit = Number(q.get('limit') ?? 10);
    // 메인 맨 위: 이미지·텍스트 합쳐서 인기순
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
        viewCount: p.viewCount ?? p.copyCount * 7 + 40,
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
      category: body.category ?? 'etc',
      type: body.type ?? 'image',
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
      type: body.type ?? p.type,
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
