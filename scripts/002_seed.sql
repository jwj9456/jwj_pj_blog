-- 테스트용 샘플 포스팅 6개 (공개 5, 임시 저장 1).
-- 모든 샘플은 작성자 "INTERFACE 샘플"과 본문 첫 줄 안내문으로 실제 게시물과 구분됩니다.
-- 1번 글은 연관 포스팅을 직접 지정한 사례, 나머지는 자동 추천 사례입니다.

begin;

delete from public.posts where author = 'INTERFACE 샘플';

insert into public.posts (id, slug, title, excerpt, content, thumbnail_url, category, tags, author, status, related_post_ids, created_at, updated_at, published_at) values
(
  '11111111-1111-4111-8111-111111111111',
  'interface-grid-systems',
  '인터페이스를 위한 그리드 시스템 설계',
  '열과 간격, 기준선을 규칙으로 만들면 화면이 늘어나도 레이아웃은 흔들리지 않습니다. 실무에서 쓰는 12열 그리드의 구성 방법을 정리했습니다.',
  $md$> 이 글은 디자인·기능 테스트용 샘플 데이터입니다.

## 왜 그리드인가

그리드는 장식이 아니라 **결정을 줄여 주는 규칙**입니다. 요소를 어디에 둘지 매번 고민하지 않아도 되고, 여러 사람이 만든 화면도 하나의 시스템처럼 보입니다.

![모듈형 그리드 다이어그램](/images/posts/grid-systems.png)

## 기본 구성 요소

| 항목 | 모바일 | 태블릿 | 데스크톱 |
| --- | --- | --- | --- |
| 열 수 | 4 | 8 | 12 |
| 거터 | 16px | 24px | 32px |
| 바깥 여백 | 16px | 32px | 64px |

## 코드로 옮기기

```css
.layout {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 2rem;
}
```

1. 열 수를 먼저 정합니다.
2. 거터와 바깥 여백을 단계별로 정합니다.
3. 컴포넌트는 열 단위로만 폭을 가집니다.

자세한 내용은 [MDN의 CSS Grid 문서](https://developer.mozilla.org/ko/docs/Web/CSS/CSS_grid_layout)를 참고하세요.
$md$,
  '/images/posts/grid-systems.png',
  '디자인',
  array['그리드', '레이아웃', '타이포그래피'],
  'INTERFACE 샘플',
  'published',
  array['44444444-4444-4444-8444-444444444444', '55555555-5555-4555-8555-555555555555']::uuid[],
  '2026-09-02T09:00:00+09', '2026-09-03T09:00:00+09', '2026-09-03T09:00:00+09'
),
(
  '22222222-2222-4222-8222-222222222222',
  'design-tokens-in-practice',
  '디자인 토큰을 코드로 옮기는 방법',
  '색상과 간격을 이름으로 관리하면 디자인 변경이 코드 한 줄로 끝납니다. CSS 변수 기반 토큰 구조를 예시와 함께 설명합니다.',
  $md$> 이 글은 디자인·기능 테스트용 샘플 데이터입니다.

## 토큰은 이름 붙은 결정입니다

`#0A0A0A` 대신 `--background`라고 부르면, 값이 바뀌어도 의미는 그대로 남습니다.

![색상 칩](/images/posts/design-tokens.png)

## 3단계 구조

- **원시 토큰**: `--gray-900`, `--orange-500`
- **의미 토큰**: `--background`, `--primary`
- **컴포넌트 토큰**: `--button-bg`

```css
:root {
  --orange-500: #ff5b14;
  --primary: var(--orange-500);
}
```

> 컴포넌트는 의미 토큰만 참조하도록 규칙을 정하세요.
$md$,
  '/images/posts/design-tokens.png',
  '개발',
  array['디자인 시스템', 'CSS', '토큰'],
  'INTERFACE 샘플',
  'published',
  '{}',
  '2026-09-20T09:00:00+09', '2026-09-21T09:00:00+09', '2026-09-21T09:00:00+09'
),
(
  '33333333-3333-4333-8333-333333333333',
  'typography-for-korean-web',
  '한국어 웹 타이포그래피의 기본',
  '한글은 라틴 문자보다 글자 면이 꽉 차 있어 줄 간격과 자간을 다르게 다뤄야 합니다. 읽기 좋은 본문을 위한 수치를 정리했습니다.',
  $md$> 이 글은 디자인·기능 테스트용 샘플 데이터입니다.

## 한글 본문의 기준값

| 속성 | 권장값 |
| --- | --- |
| 본문 크기 | 16~18px |
| 줄 간격 | 1.6~1.8 |
| 한 줄 길이 | 35~45자 |

![한글 활자](/images/posts/korean-typography.png)

## 줄바꿈

`word-break: keep-all`을 적용하면 단어 중간에서 줄이 바뀌지 않습니다.

```css
article p {
  word-break: keep-all;
  line-height: 1.75;
}
```
$md$,
  '/images/posts/korean-typography.png',
  '디자인',
  array['타이포그래피', '한글', '가독성'],
  'INTERFACE 샘플',
  'published',
  '{}',
  '2026-10-11T09:00:00+09', '2026-10-12T09:00:00+09', '2026-10-12T09:00:00+09'
),
(
  '44444444-4444-4444-8444-444444444444',
  'nextjs-app-router-data',
  'Next.js App Router 데이터 흐름 정리',
  '서버 컴포넌트에서 데이터를 읽고, 서버 액션으로 쓰고, 캐시를 갱신하는 흐름을 하나의 그림으로 정리합니다.',
  $md$> 이 글은 디자인·기능 테스트용 샘플 데이터입니다.

## 읽기는 서버에서

서버 컴포넌트는 데이터베이스를 직접 조회할 수 있습니다. 클라이언트로 비밀 키가 넘어가지 않습니다.

![데이터 흐름](/images/posts/data-flow.png)

## 쓰기는 서버 액션으로

```ts
'use server'

export async function savePost(formData: FormData) {
  await requireAdmin()
  // 검증 후 저장
  revalidatePath('/posts')
}
```

- 권한 검사는 **항상 서버에서** 다시 수행합니다.
- 저장 후에는 관련 경로를 다시 검증합니다.
$md$,
  '/images/posts/data-flow.png',
  '개발',
  array['Next.js', 'React', '서버 컴포넌트'],
  'INTERFACE 샘플',
  'published',
  '{}',
  '2026-11-05T09:00:00+09', '2026-11-06T09:00:00+09', '2026-11-06T09:00:00+09'
),
(
  '55555555-5555-4555-8555-555555555555',
  'accessible-focus-states',
  '키보드 사용자를 위한 포커스 상태',
  '포커스 표시를 지우면 키보드 사용자는 길을 잃습니다. 디자인을 해치지 않으면서 분명한 포커스 스타일을 만드는 방법입니다.',
  $md$> 이 글은 디자인·기능 테스트용 샘플 데이터입니다. 대표 이미지가 없는 경우의 레이아웃을 확인하기 위해 이미지를 비워 두었습니다.

## outline을 지우지 마세요

`outline: none`만 남기면 접근성이 깨집니다. 대신 `:focus-visible`을 사용하세요.

```css
:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 3px;
}
```

## 체크리스트

1. Tab 키로 모든 버튼에 도달할 수 있는가
2. 포커스 위치가 눈에 띄는가
3. 레이아웃 그리드와 포커스 링이 겹치지 않는가
$md$,
  null,
  '접근성',
  array['접근성', 'CSS', '레이아웃'],
  'INTERFACE 샘플',
  'published',
  '{}',
  '2026-12-01T09:00:00+09', '2026-12-02T09:00:00+09', '2026-12-02T09:00:00+09'
),
(
  '66666666-6666-4666-8666-666666666666',
  'dark-mode-contrast-check',
  '작성 중: 다크 모드 색상 대비 점검',
  '임시 저장 상태의 샘플 글입니다. 공개 목록과 연관 포스팅에 나타나지 않아야 합니다.',
  $md$> 이 글은 임시 저장 상태의 샘플 데이터입니다.

## 메모

- 본문 텍스트 대비 4.5:1 이상
- 보조 텍스트도 확인할 것
$md$,
  null,
  '접근성',
  array['접근성', '색상', 'CSS'],
  'INTERFACE 샘플',
  'draft',
  '{}',
  '2026-12-18T09:00:00+09', '2026-12-18T09:00:00+09', null
);

insert into public.post_drafts (post_id, slug, title, excerpt, content, thumbnail_url, category, tags, author, related_post_ids, updated_at)
select id, slug, title, excerpt, content, thumbnail_url, category, tags, author, related_post_ids, updated_at
from public.posts where author = 'INTERFACE 샘플';

commit;
