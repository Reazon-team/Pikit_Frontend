export interface Tag {
  id: string;
  name: string;
}

export type AiModel = 'GPT-4' | 'GPT-3.5' | 'CLAUDE-3' | 'GEMINI-PRO';

export interface SearchFilter {
  keyword?: string;
  tags?: string[];
  aiModel?: AiModel;
  sortBy?: 'latest' | 'popular';
}

export interface User {
  userId: number;
  username: string;
  nickname: string;
  createdAt?: string;
}

export interface AuthorInfo {
  userId: number;
  nickname: string;
}

/** 프롬프트 종류: 이미지(사진 변환) / 텍스트(글로 답을 받는 것, 예: 운세). 백엔드 추가 필요 */
export type PromptType = 'image' | 'text';

export interface PromptListItem {
  id: number;
  title: string;
  description: string | null;
  beforeImageUrl: string;
  afterImageUrl: string;
  aiModel: string | null;
  copyCount: number;
  likeCount: number;
  bookmarkCount: number;
  /** 본 사람 수. 목록 응답에도 넣어 달라고 백엔드에 요청 필요 */
  viewCount?: number;
  /** 종류. 없으면 image 로 본다 */
  type?: PromptType;
  author: AuthorInfo;
  createdAt: string;
  isLiked: boolean;
  isBookmarked: boolean;
}

export interface PromptDetail extends PromptListItem {
  promptText: string;
  instagramUrl: string | null;
  viewCount: number;
  updatedAt: string;
}

export interface ToggleResponse {
  liked?: boolean;
  bookmarked?: boolean;
  count: number;
}

export interface CopyResponse {
  copyCount: number;
}

export type PromptSort = 'latest' | 'popular' | 'random';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: number;
  username: string;
  nickname: string;
  isAdmin: boolean;
}

export interface PromptAdminItem {
  id: number;
  title: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  promptText: string;
  visible: boolean;
  copyCount: number;
  createdAt: string;
  /** 주제 (src/lib/categories.ts 의 key). 백엔드 추가 필요 */
  category?: string;
  /** 종류. 없으면 image */
  type?: PromptType;
}

export interface SignupRequest {
  username: string;
  password: string;
  nickname: string;
}

export interface QuestionResponse {
  id: number;
  title: string;
  content: string;
  imageUrl: string | null;
  viewCount: number;
  commentCount: number;
  authorNickname: string;
  authorId: number;
  isAuthor: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionCreateRequest {
  title: string;
  content: string;
  imageUrl?: string;
}

export interface QuestionUpdateRequest {
  title: string;
  content: string;
  imageUrl?: string;
}

export interface CommentResponse {
  id: number;
  content: string;
  authorNickname: string;
  authorId: number;
  isAuthor: boolean;
  createdAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string | null;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
}

// 주제(카테고리). key 는 서버 값, label 은 화면 글자, count 는 이 주제의 프롬프트 수(관리용)
export interface CategoryItem {
  key: string;
  label: string;
  count?: number;
}
