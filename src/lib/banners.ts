// 메인 맨 위 배너. 여기서 추가·삭제·순서 변경을 한다. (위에서부터 차례로 보인다)
//
// 두 가지 방식 중 하나로 만든다.
// 1) 이미지 배너: image 에 public 폴더 안 이미지 주소. 권장 크기 1920×256 (가로:세로 = 7.5:1)
//    글자는 이미지 가운데쪽에 두기. 화면이 좁으면 양 끝이 잘릴 수 있다.
// 2) 글자 배너: 이미지 없이 small(작은 글자) / title(큰 글자) / tone(색) 만 정하면 된다.
//
// href 를 넣으면 배너를 눌렀을 때 그 주소로 간다. (http 로 시작하면 새 창)

export type BannerTone = 'orange' | 'dark' | 'cream';

export interface Banner {
  id: string;
  /** 이미지 배너 */
  image?: string;
  /** 이미지 배너일 때 화면 읽기용 설명 / 글자 배너의 작은 글자 */
  small?: string;
  /** 글자 배너의 큰 글자 */
  title?: string;
  tone?: BannerTone;
  href?: string;
}

export const BANNERS: Banner[] = [
  {
    id: 'no-dm',
    small: '댓글 · 팔로우 · DM 없이',
    title: '인스타에서 본 그 프롬프트, 여기 다 있어요',
    tone: 'orange',
  },
  {
    id: 'how-to',
    small: '처음이라면',
    title: '복사해서 ChatGPT에 사진 1장과 같이 보내면 끝',
    tone: 'dark',
  },
  {
    id: 'brand',
    image: '/banner.png',
    small: '쉽게 찾고, 바로 복사하는 이미지 프롬프트 모음 Pikit',
    tone: 'cream',
  },
];
