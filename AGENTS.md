<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## 프로젝트 메모리 뱅크

- 작업을 시작하기 전에 프로젝트 루트의 `.codex/memory-bank/` 내부 문서 파일을 모두 읽고 현재 작업 컨텍스트에 추가한다. 하위 폴더에 문서가 있으면 함께 확인한다.
- `.codex/memory-bank/architecture.md`에서 프로젝트 구조, 라우팅, 기술 스택, 데이터 흐름 및 개발 환경을 파악한다.
- 메모리 뱅크를 참고한 뒤 관련 소스 코드와 설정을 확인하여 현재 구현을 기준으로 작업한다.
- 작업 중 아키텍처나 주요 설계 결정이 변경되면 관련 메모리 뱅크 문서를 실제 구현에 맞게 갱신한다.

