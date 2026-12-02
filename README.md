<div align="center">

# 🎨 Pikit Frontend

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.2.5-black?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js"/>
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind"/>
  <img src="https://img.shields.io/badge/Zustand-1F2937?style=for-the-badge&logo=react&logoColor=white" alt="Zustand"/>
  <img src="https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Pages"/>
</p>

<p align="center">
  <strong>AI 프롬프트 아카이브 · 프론트엔드</strong><br/>
  쉽게 찾고, 바로 복사하는 이미지·텍스트 프롬프트 모음
</p>

<p align="center">
  <a href="https://pikit.life">🌐 Live</a> ·
  <a href="https://github.com/Reazon-team/Pikit_Backend">⚙️ Backend</a> ·
  <a href="#-시작하기">🚀 시작하기</a>
</p>

<br/>

<img src="./public/screenshots/home.png" alt="Pikit 메인 (어두운 화면)" width="900"/>

</div>

---

## 📖 소개

**Pikit**은 인기 있는 AI 프롬프트를 모아 **누구나 쉽게 보고 복사**할 수 있는 아카이브입니다.

- **이미지 프롬프트** — 원본과 AI 변환 결과를 **Before/After 슬라이더**로 비교
- **텍스트 프롬프트** — 운세·타로처럼 글로 답을 받는 프롬프트를 썸네일과 함께 모음

<br/>

## ✨ 주요 기능

### 🎯 사용자
- 🔥 **요즘 인기** — 메인 맨 위에서 인기 프롬프트 3개(이미지·텍스트)를 넘겨 보기. 양옆 카드가 이어진 캐러셀, 휴대폰은 밀어서 넘기기
- 🖼️ **이미지 / 텍스트 목록** — 카테고리 **여러 개 골라 거르기** + 인기순·최신순 정렬
- 🔀 **Before/After 슬라이더** — 상세 창에서 원본과 결과 비교
- 📋 **원클릭 복사 · 북마크** — 카드 위 동그란 버튼으로 바로
- 🔍 **통합 검색** — `/` 또는 `⌘K`
- 🌗 **밝은 / 어두운 화면** — 헤더 버튼으로 전환, 브라우저에 기억 (기본은 어두운 화면)
- 🔐 **회원** — JWT 로그인·회원가입, 닉네임·비밀번호 변경, 탈퇴

### 🛠 관리자 (`/admin/prompts`)
- **프롬프트 탭** — 등록·수정·삭제, 노출 켜기/끄기, 표 머리글 눌러 정렬(제목·종류·복사 수·노출·등록일)
- **종류 선택** — 이미지(전·후 이미지) / 텍스트(썸네일 1장)
- **카테고리 탭** — 이미지·텍스트 카테고리 각각 등록·이름 변경·순서 변경·삭제 (「기타」는 기본, 삭제한 카테고리의 프롬프트는 「기타」로)
- **이미지 업로드** — Cloudflare R2, 한 장 최대 2.5MB

<br/>

## 🖼️ 스크린샷

<table>
  <tr>
    <td align="center"><strong>메인 · 밝은 화면</strong></td>
    <td align="center"><strong>프롬프트 상세 (Before/After)</strong></td>
  </tr>
  <tr>
    <td><img src="./public/screenshots/home-light.png" alt="메인 밝은 화면" width="440"/></td>
    <td><img src="./public/screenshots/detail.png" alt="상세 창" width="440"/></td>
  </tr>
  <tr>
    <td align="center"><strong>이미지 프롬프트 목록</strong></td>
    <td align="center"><strong>관리 · 프롬프트</strong></td>
  </tr>
  <tr>
    <td><img src="./public/screenshots/list.png" alt="이미지 목록" width="440"/></td>
    <td><img src="./public/screenshots/admin.png" alt="관리 프롬프트" width="440"/></td>
  </tr>
  <tr>
    <td align="center"><strong>관리 · 카테고리</strong></td>
    <td align="center"><strong>휴대폰</strong></td>
  </tr>
  <tr>
    <td><img src="./public/screenshots/admin-category.png" alt="관리 카테고리" width="440"/></td>
    <td align="center"><img src="./public/screenshots/mobile.png" alt="휴대폰 메인" width="220"/></td>
  </tr>
</table>

<br/>

## 🛠 기술 스택

| 분야 | 기술 |
|---|---|
| **Framework** | Next.js 16.2.5 (App Router, Static Export) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS v4 (`@theme` 토큰 + 밝은/어두운 화면) |
| **State** | Zustand |
| **HTTP** | Fetch API + 자동 토큰 갱신 클라이언트 |
| **Icons** | Lucide React |
| **Deploy** | Cloudflare Pages |

<br/>

## 📁 프로젝트 구조

```text
Pikit_Frontend/
├── DESIGN_SYSTEM.md            # 디자인 시스템 (색·글자·크기·부품·배치 규칙)
├── src/
│   ├── app/                    # 페이지
│   │   ├── page.tsx            # 메인 (요즘 인기 + 목록)
│   │   ├── prompts/detail/     # 상세 페이지 (?id=, 공유 링크용)
│   │   ├── admin/prompts/      # 관리 (프롬프트 / 카테고리 탭)
│   │   ├── bookmarks/, settings/
│   ├── components/
│   │   ├── ui/                 # 공통 부품 (Button, IconButton, Chip, Badge, Dropdown …)
│   │   ├── home/               # HomeHero, AllPromptsSection, SortMenu
│   │   ├── cards/, prompt/, search/, admin/, layout/, common/
│   ├── stores/                 # Zustand (auth, ui, category, toast)
│   ├── lib/                    # API 클라이언트, 가짜 데이터(mock), 유틸
│   └── types/
├── public/screenshots/         # README 스크린샷
└── next.config.ts              # output: 'export'
```

<br/>

## 🚀 시작하기

### 사전 요구사항
- Node.js 20+
- npm

### 설치 및 실행

```bash
git clone https://github.com/Reazon-team/Pikit_Frontend.git
cd Pikit_Frontend
npm install

# 백엔드에 붙여서 실행
echo "NEXT_PUBLIC_API_URL=http://localhost:8080" > .env.local

npm run dev
```

### 서버 없이 화면만 보기 (가짜 데이터)

```bash
# .env.local
NEXT_PUBLIC_USE_MOCK=true
NEXT_PUBLIC_MOCK_SEED=real   # (선택) 실제 사이트 프롬프트 사본으로
```

- 이메일이 `admin`으로 시작하면 관리자로 로그인됩니다. 비밀번호는 아무거나.
- 데이터는 탭을 닫기 전까지 브라우저(sessionStorage)에만 남습니다.

### 스크립트

```bash
npm run dev       # 개발 서버
npm run build     # 정적 빌드 → out/
npm run start     # 빌드 결과 서빙
npm run lint      # ESLint
```

<br/>

## 🌐 배포

`main` 브랜치 푸시 시 **Cloudflare Pages**가 자동 빌드·배포합니다.

| 항목 | 값 |
|---|---|
| Build command | `npx next build` |
| Build output | `out` |
| Framework preset | `Next.js (Static HTML Export)` |
| Environment | `NEXT_PUBLIC_API_URL` (백엔드 URL) |

상세 페이지는 **쿼리 파라미터 방식**(`/prompts/detail?id=`)이라 정적 빌드 뒤에 새로 등록된 프롬프트도 바로 열립니다.

<br/>

## 🎨 디자인 시스템

자세한 규칙은 [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)에 있습니다. 화면을 고칠 때는 이 규칙과 `src/components/ui/` 부품만 씁니다.

| 토큰 | 밝은 화면 | 어두운 화면 |
|---|---|---|
| Primary | `#FF6B03` | `#FF6B03` |
| Background | `#FFFFFF` | `#121212` |
| Surface | `#F9F9F9` | `#1A1A1A` |
| Line | `#EBEBEB` | `#2C2C2C` |
| Text | `#111111` | `#F3F3F3` |
| Danger | `#E53A36` | `#E53A36` |
| Font | Pretendard | Pretendard |

- **납작하게** — 그림자 대신 얇은 테두리
- **주황은 아껴서** — 화면에서 가장 중요한 동작 하나와 "지금 고른 것"에만
- **둥글기** — 고르는 것(칩·드롭박스·아이콘 버튼)은 완전히 둥글게, 하는 것(버튼·입력창)은 8px

<br/>

## 🤝 연관 리포지토리

- ⚙️ [Pikit Backend (Spring Boot)](https://github.com/Reazon-team/Pikit_Backend)
