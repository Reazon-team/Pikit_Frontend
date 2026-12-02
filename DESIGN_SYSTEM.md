# Pikit 디자인 시스템

화면을 새로 만들거나 고칠 때 이 규칙과 부품만 쓴다. 새 모양이 필요하면 먼저 여기에 추가하고 쓴다.
색·글자 값은 `src/app/globals.css`, 부품은 `src/components/ui/` 에 있다.

## 1. 기본 방향

- **어두운 화면이 기본**이고, 헤더 해·달 버튼으로 밝은 화면으로 바꿀 수 있다 (`<html data-theme="dark|light">`, 브라우저에 `pikit-theme` 로 기억). 새 화면은 두 화면에서 모두 확인한다.
- **납작하게**: 그림자 대신 얇은 테두리(1px, `line-100`)로 나눈다. 그림자는 떠 있는 것(드롭박스 목록, 창, 마우스 올린 카드)에만.
- **주황은 아껴서**: 화면에서 가장 중요한 동작 1개(로그인, 복사, 등록)와 "지금 고른 것" 표시에만 쓴다.

## 2. 기초 값

### 색 (Tailwind 이름)

| 용도 | 이름 | 쓰는 곳 |
| --- | --- | --- |
| 포인트 | `primary` | 주 버튼, 켜진 스위치, 강조 숫자 |
| 포인트 연한 바탕 | `primary-soft` | 주황 표시(Badge), 고른 카드 바탕 |
| 글자 1 | `gr-100` | 제목, 본문 |
| 글자 2 | `gr-200` | 보조 설명, 고르지 않은 칩 글자 |
| 글자 3 | `gr-300` | 안내 글자, 숫자, 표 머리글, 아이콘 |
| 선 진하게 | `gr-400` | 마우스 올렸을 때 테두리 |
| 바탕 1 | `bg-100` | 페이지 바탕 |
| 바탕 2 | `bg-200` | 상자 안 바탕(프롬프트 본문, 표 줄 마우스 올림) |
| 바탕 3 | `bg-300` | 사진 자리, 회색 표시, 버튼 마우스 올림 |
| 선 | `line-100` | 모든 테두리·구분선 |
| 위험 | `danger` | 삭제, 오류 문구 |
| 늘 어두운 색 | `ink` | 사진 위 흰 버튼의 아이콘처럼 화면색과 상관없이 어두워야 할 때 |

### 글자 (`text-` 뒤에 붙인다)

| 이름 | 크기 | 쓰는 곳 |
| --- | --- | --- |
| `heading-xl` | 28 | 메인 맨 위 큰 제목 |
| `heading-lg` | 24 | 페이지 제목(PC) |
| `heading-md` | 20 | 페이지 제목(휴대폰), 창 제목 |
| `heading-s` | 18 | 카드 제목(PC), 빈 화면 제목 |
| `body-600` / `500` / `400` | 16 | 본문, 큰 버튼 |
| `caption-lg-500` / `400` | 14 | 버튼·칩·입력창 글자, 보조 설명 |
| `caption` | 12 | 작은 표시(Badge), 단축키 |

페이지 제목은 `text-heading-md md:text-heading-lg` 로 쓴다.

### 높이 (누르는 것)

| 크기 | 높이 | 쓰는 곳 |
| --- | --- | --- |
| sm | 36px (`h-9`) | 헤더, 칩, 드롭박스, 작은 검색창, 아이콘 버튼, 툴바 버튼 |
| md | 40px (`h-10`) | 헤더 큰 검색창, 일반 버튼 |
| lg | 48px (`h-12`) | 입력창(TextField), 창 아래 큰 버튼 |

### 둥글기

| 모양 | 값 | 쓰는 곳 |
| --- | --- | --- |
| 완전히 둥글게 | `rounded-full` | **고르는 것**: 칩, 드롭박스, 아이콘 버튼, Badge |
| 8px | `rounded-md` | **하는 것·입력하는 것**: 버튼(로그인, 등록, 복사), 입력창, 검색창 |
| 12px | `rounded-xl` | 카드 사진, 표·설정 상자 |
| 16px | `rounded-2xl` | 메인 맨 위 큰 사진, 창 |

### 간격

- 페이지 좌우 여백: `px-4 md:px-6`, 최대 너비 `max-w-[1280px]`
- 페이지 위 여백(헤더 아래 ~ 제목): `pt-4 md:pt-8` — 이미지·텍스트·관리·북마크·설정 모두 같게
- 칩·버튼끼리: `gap-1.5` ~ `gap-2`
- 카드 목록: `gap-x-3 gap-y-8 sm:gap-x-5 lg:gap-y-10`

## 3. 부품 (`src/components/ui/`)

### 3.1 Button

```tsx
<Button size="sm">등록</Button>                 // 주황
<Button variant="secondary">취소</Button>        // 얇은 테두리
<Button variant="ghost">더 보기</Button>         // 글자만
<Link className={buttonClass('primary', 'md')} /> // 링크에 같은 모양
```

- 주황(`primary`)은 한 화면에 하나만.
- 아이콘은 글자 앞에, 크기 16(sm·md) / 18(lg).

### 3.2 IconButton

```tsx
<IconButton label="수정"><Pencil size={16} /></IconButton>            // ghost: 표·툴바
<IconButton variant="outline" label="다음"><ChevronRight size={18} /></IconButton>
<IconButton variant="float" label="북마크" active={on}>...</IconButton> // 사진 위 반투명 흰 버튼
```

- 36px 동그라미 하나만 쓴다. `label` 은 꼭 넣는다.

### 3.3 Chip

여러 개 중 하나를 고를 때(주제, 종류). 고른 칩은 반전(진한 바탕 + 바탕색 글자).

```tsx
<Chip selected={value === 'pet'} onClick={...}>반려동물</Chip>
```

아이콘은 넣지 않는다.

### 3.4 Badge

누를 수 없는 상태·종류 표시. `tone="primary"` 는 강조할 때만.

```tsx
<Badge>이미지</Badge>
<Badge tone="primary">텍스트</Badge>
```

### 3.5 SearchInput

목록 안에서 찾는 작은 입력창(36px, 입력창이라 8px 둥글기).

```tsx
<SearchInput value={q} onChange={setQ} placeholder="제목으로 찾기" />
```

### 3.6 그 밖의 부품

- `TextField`: 로그인·설정 같은 입력 칸 (48px, 8px 둥글기, 오류 문구 포함)
- `Switch`: 켜기/끄기
- `Dropdown`: 고르기 상자(36px·완전히 둥글게). 기본값이 아닌 걸 고르면 `highlighted` 로 테두리를 진하게. 정렬(`SortMenu`)·주제 거르기에 쓴다
- `Modal`, `ConfirmDialog`, `Toast`, `EmptyState` (`components/common`)

## 4. 화면 배치 규칙

- **목록 위 줄**: 왼쪽에 큰 제목(`text-heading-md md:text-heading-lg`), 오른쪽에 고르기 상자(주제 → 정렬 순). 주제는 칩 대신 `Dropdown`.
- **창 아래 버튼**: 「취소」(`secondary`) + 확인(`primary`, 삭제·탈퇴는 `danger`)을 같은 너비 두 칸으로, 크기 `lg`(48px). 왼쪽이 취소. 버튼 위에 구분선은 넣지 않는다.
- **빈 목록**: 아이콘·버튼 없이 회색 글자 한 줄 `아직 프롬프트가 없어요` (`text-body-400 text-gr-200`, 위아래 `py-24`).
- **표**: 바깥 테두리 `rounded-xl border-line-100`, 머리글은 바탕 없이 `text-gr-300`, 줄 사이 선 `line-100`, 마우스 올리면 `bg-200`.
  - 정렬: 썸네일·제목(글이 긴 칸)만 왼쪽, 나머지(종류·숫자·스위치·날짜·관리)는 모두 가운데. 머리글도 같은 정렬.
  - 줄마다 하는 일(수정·삭제)은 맨 오른쪽 칸에 아이콘 버튼(`IconButton`, 연필·휴지통)으로, 머리글은 「수정 / 삭제」. 삭제는 마우스 올리면 빨강.
- **사진 비율**: 카드·썸네일은 가로 4:3, 메인 맨 위는 16:9.
