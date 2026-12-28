# INTERFACE/LOG 프로젝트 아키텍처

## 프로젝트 개요

인터페이스 설계, 디자인 시스템, 프런트엔드 개발에 관한 한국어 기술 블로그다. 방문자는 글을 탐색하고 읽을 수 있으며, 관리자는 로그인하여 작성, 임시 저장, 미리보기, 발행, 비공개 전환 및 삭제를 수행한다.

## 기술 스택

| 영역 | 구성 |
| --- | --- |
| 프레임워크 | Next.js 16.4.6 (App Router), React 19, TypeScript 5.7.3 |
| 패키지 관리 | pnpm 12.3.4, pnpm-lock.yaml |
| UI | Tailwind CSS 4, shadcn/ui, Base UI, Lucide React, Sonner |
| 데이터 및 인증 | Supabase PostgreSQL, Supabase Auth, @supabase/ssr, @supabase/supabase-js |
| Markdown | react-markdown, remark-gfm |
| 폰트 | IBM Plex Sans KR, IBM Plex Mono (next/font/google) |
| 분석 | Vercel Analytics (프로덕션 환경) |

## 디렉터리 구조

```text
.
├── .codex/memory-bank/        # 프로젝트 컨텍스트 문서
├── AGENTS.md                 # 에이전트 작업 지침
├── app/                      # App Router 페이지와 서버 액션
│   ├── layout.tsx            # 전역 레이아웃, 폰트, 메타데이터, 토스트
│   ├── globals.css           # 디자인 토큰 및 전역 스타일
│   ├── not-found.tsx
│   ├── (site)/               # 공개 블로그 라우트 그룹
│   │   ├── layout.tsx        # 사이트 헤더와 푸터
│   │   ├── page.tsx          # 홈
│   │   ├── error.tsx
│   │   └── posts/
│   │       ├── page.tsx      # 글 목록과 검색
│   │       ├── loading.tsx
│   │       └── [slug]/page.tsx
│   └── admin/
│       ├── page.tsx          # 관리자 진입
│       ├── login/page.tsx
│       ├── actions.ts        # 게시글 관리 서버 액션
│       ├── auth-actions.ts   # 인증 서버 액션
│       └── (panel)/
│           ├── layout.tsx
│           └── posts/
│               ├── page.tsx
│               ├── new/page.tsx
│               └── [id]/
│                   ├── edit/page.tsx
│                   └── preview/page.tsx
├── components/
│   ├── site/                 # 헤더, 푸터, 히어로, 섹션 제목
│   ├── posts/                # 카드, 본문, 검색, 페이지네이션, 연관 글
│   ├── admin/                # 로그인 폼, 관리 테이블, 편집기
│   └── ui/                   # 공통 UI
├── lib/
│   ├── posts/                # 도메인 타입, 조회, 변환, 검증, 필터, 추천
│   ├── supabase/             # 서버·프록시·서비스 역할 클라이언트
│   ├── site.ts               # 사이트 정보 및 페이지 크기 상수
│   └── utils.ts              # 공통 스타일 유틸리티
├── public/                   # 아이콘, 플레이스홀더, 샘플 게시글 이미지
├── scripts/
│   ├── 001_schema.sql        # 데이터베이스 스키마 및 RLS
│   └── 002_seed.sql          # 샘플 게시글 7개 (발행 6개, 임시 저장 1개)
├── proxy.ts                  # 요청별 세션 갱신 및 관리자 접근 제어
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── vercel.json               # Next.js 서버 배포 설정
├── .env.example              # 환경 변수 이름과 로컬 초기화 옵션
├── next.config.mjs
├── tsconfig.json             # TypeScript 설정, @/* 경로 별칭
├── postcss.config.mjs
└── components.json           # shadcn 설정
```

.next/, node_modules/, next-env.d.ts는 실행 및 설치 과정에서 생성된다. .env*는 Git에서 제외된다.

## 라우팅

| URL | 책임 |
| --- | --- |
| / | 최신 글 최대 5개, 카테고리 및 태그 색인 |
| /posts | 검색, 카테고리·태그 필터, 정렬, 페이지네이션 |
| /posts/[slug] | 발행 글 상세, 메타데이터, 연관 글, 이전 슬러그 리다이렉트 |
| /admin | 관리자 진입 및 리다이렉트 |
| /admin/login | 로그인 또는 최초 관리자 등록 |
| /admin/posts | 관리자 게시글 목록 및 상태 관리 |
| /admin/posts/new | 새 글 작성 |
| /admin/posts/[id]/edit | 기존 글 편집 |
| /admin/posts/[id]/preview | 임시 저장본 미리보기 |

(site)와 (panel)은 URL에 포함되지 않는 라우트 그룹이다. 페이지는 기본적으로 서버 컴포넌트이며, 상호작용이 필요한 편집기와 폼 등은 클라이언트 컴포넌트다. 별도 REST API 라우트 없이 서버 컴포넌트와 서버 액션에서 Supabase를 호출한다.

## 데이터 흐름

### 공개 페이지

1. proxy.ts가 lib/supabase/proxy.ts를 통해 세션을 갱신한다.
2. 서버 컴포넌트가 lib/posts/queries.ts의 listPublishedPosts 또는 getPublishedPostBySlug를 호출한다. 공개 조회는 status = 'published' 조건을 명시하며 React cache를 활용한다.
3. lib/supabase/server.ts가 요청 쿠키를 사용하는 서버 클라이언트를 생성한다.
4. lib/posts/mappers.ts가 DB의 snake_case 필드를 TypeScript의 camelCase 모델로 변환한다.
5. lib/posts/filter.ts가 게시글 요약 목록을 메모리에서 필터링한다. URL 쿼리 q, category, tag, sort, page를 지원하고 페이지마다 6개를 표시한다.
6. lib/posts/related.ts는 직접 지정, 공통 태그 수, 동일 카테고리, 최신 발행일 우선순위에 따라 최대 3개의 연관 글을 선정한다.

### 관리자 페이지

1. Supabase Auth 이메일/비밀번호 인증 뒤 admins 테이블의 관리자 등록 여부를 확인한다.
2. lib/posts/admin.ts의 getAdminContext와 requireAdmin이 서버에서 권한을 검사한다.
3. components/admin/post-editor.tsx가 app/admin/actions.ts의 서버 액션을 호출한다. 입력 정제·검증, 슬러그 생성 및 중복 확인은 lib/posts/utils.ts와 서버 액션에서 처리한다.
4. 임시 저장은 post_drafts에 기록하며, 새 글은 posts에 draft 상태의 행도 생성한다. 작업본은 편집과 미리보기에 사용된다.
5. 발행 시 작업본을 posts에 반영하고 published 상태로 전환하며, 기존 발행일을 보존하고 슬러그 변경 시 slug_redirects를 관리한다.
6. 발행, 비공개 전환, 삭제 후 revalidatePath로 공개 페이지와 관리자 목록을 갱신한다.

## 데이터베이스

scripts/001_schema.sql이 스키마, 인덱스, 관리자 확인 함수 및 Row Level Security(RLS) 정책을 정의한다.

| 테이블 | 책임 |
| --- | --- |
| posts | 발행본 또는 미발행 글의 기본 레코드. 제목, 슬러그, 본문, 요약, 카테고리, 태그, 대표 이미지, 작성자, 연관 글 ID, 상태 및 시간 정보 |
| post_drafts | post_id 기준 편집 중인 작업본 |
| slug_redirects | 과거 슬러그와 게시글 ID 연결 |
| admins | Supabase Auth 사용자 ID와 관리자 표시 이름 |

공개 방문자의 DB 접근 권한은 발행된 게시글 및 공개 글의 슬러그 리다이렉트 조회로 제한된다. 관리자 쓰기 작업과 작업본 조회에는 관리자 권한이 필요하다. lib/supabase/service.ts의 서비스 역할 클라이언트는 최초 관리자 등록과 관리자 존재 여부 확인에 사용한다.

## 스타일 및 콘텐츠

- app/globals.css에서 CSS 변수 및 Tailwind 디자인 토큰을 관리한다. 검은색 계열 배경, 주황색 강조색(#ff5b14), 직각 테두리, 격자 배경을 사용한다.
- components/ui/, components/site/, components/posts/의 관련 컴포넌트를 재사용한다.
- components/posts/markdown.tsx가 GFM Markdown을 렌더링하며 원시 HTML 해석을 비활성화하고 기본 URL 변환을 사용한다.
- lib/site.ts에서 사이트 명칭, 설명, POSTS_PER_PAGE, RELATED_LIMIT를 관리한다.

## 개발 환경

Supabase 연결에 사용할 환경 변수는 다음과 같다. 로컬 개발에서는 `.env.example`을 참고해 루트의 `.env.local`을 설정한다.

| 환경 변수 | 용도 |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Supabase 프로젝트 URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | 공개 클라이언트 키 |
| SUPABASE_SERVICE_ROLE_KEY | 로컬 개발에서 최초 관리자 계정을 생성할 때 쓰는 서버 전용 키 |

서비스 역할 키는 서버에서만 사용하며 실제 키를 문서나 Git에 기록하지 않는다. DB 초기화에는 001_schema.sql을 적용하고 테스트 데이터가 필요한 경우 002_seed.sql을 사용한다.

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm dev
corepack pnpm build
corepack pnpm start
```

기본 개발 주소는 http://localhost:3000 이다. package.json에는 별도 lint 또는 test 스크립트가 정의되어 있지 않다. TypeScript는 strict 모드이고 next.config.mjs는 빌드 시 타입 오류 무시와 이미지 최적화 비활성화 설정을 사용한다.

로컬 미리보기에서는 실제 Supabase 환경변수가 없어 node_modules/local-preview.cjs의 임시 읽기 전용 API를 통해 SQL 샘플 게시글을 제공한다. 해당 스크립트는 Git에서 제외되는 로컬 도구다. 관리자 인증과 쓰기 작업에는 실제 DB 연결이 필요하다.

## Vercel 배포

`vercel` 브랜치는 Vercel Git 연동을 통해 Next.js 서버로 배포한다. `vercel.json`은 Next.js 프레임워크, pnpm 잠금 파일을 사용하는 설치 명령, 필수 환경 변수를 검증하는 서버 빌드 명령을 지정한다. Node.js 24.x와 pnpm 12.3.4는 `package.json`에 지정한다.

1. 신규 Supabase 프로젝트라면 SQL Editor에서 `scripts/001_schema.sql`을 적용한다. 샘플 게시글이 필요한 새 테스트 DB에서는 `scripts/002_seed.sql`을 적용할 수 있다.
2. 관리자 계정이 없다면 Supabase 대시보드의 **Authentication → Users**에서 이메일과 비밀번호로 사용자를 만들고 이메일을 확인 처리한다. 사용자 UID를 사용해 SQL Editor에서 아래 예시처럼 관리자 레코드를 추가한다. 기존 `public.admins`에 등록된 계정은 그대로 로그인할 수 있다.
3. 현재 변경 사항을 커밋하고 원격 저장소에 `vercel` 브랜치를 푸시한다. Vercel의 **Add New → Project**에서 `jwj9456/jwj_pj_blog`를 가져온다. 프로젝트 루트는 저장소 루트이며, 프레임워크는 **Next.js**다. 빌드와 설치 명령은 `vercel.json`을 따른다.
4. Vercel 프로젝트 **Settings → Environment Variables**에서 Production에 `NEXT_PUBLIC_SUPABASE_URL`과 `NEXT_PUBLIC_SUPABASE_ANON_KEY`를 지정한다. 후자에는 Supabase의 publishable 또는 anon 키를 넣는다. Preview 배포를 사용하는 경우 Preview 환경에도 해당 환경의 두 값을 등록한다.
5. Vercel 프로젝트 **Settings → Environments → Production → Branch Tracking**을 `vercel`로 설정한다. 이후 `vercel` 브랜치 푸시로 운영 배포가 시작된다. 첫 배포에 다른 브랜치가 선택된 경우 `vercel` 브랜치의 커밋으로 새 배포를 만든다. 변경한 환경 변수는 새 배포에 반영된다.
6. 배포 URL에서 홈, `/posts`, `/admin/login`을 확인한다. 관리자 로그인 후 `/admin/posts`에서 글을 관리한다.

```sql
insert into public.admins (user_id, display_name)
values ('<Supabase 사용자 UID>', '관리자 이름')
on conflict (user_id) do nothing;
```

최초 관리자 등록 화면과 서버 액션은 `SUPABASE_SERVICE_ROLE_KEY`가 설정된 로컬 개발 모드에서만 활성화된다. Vercel Production과 Preview에는 관리자 등록을 위한 서비스 역할 키가 필요하지 않다. 이 설정은 Vercel의 Git 연동을 사용한다.

## 유지보수

- Next.js 변경 작업 전 설치된 버전의 node_modules/next/dist/docs/에서 관련 문서를 확인한다.
- 공개 조회, 관리자 권한 검사, 발행본과 작업본 분리, 슬러그 리다이렉트 로직의 관계를 고려한다.
- 폴더 구조와 라우트, 데이터 모델, 환경 설정이 바뀌면 이 문서를 실제 코드에 맞게 갱신한다.
