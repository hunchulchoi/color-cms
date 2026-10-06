# Color CMS (콘텐츠·문화 반응형 웹사이트 & CMS)

> **위시켓 158859 프로젝트**
>
> - **범위**: 약 30페이지 반응형 웹 퍼블리싱 (시안 미제공으로 자체 디자인 제작) + 관리자 CMS 개발 + 배포
> - **주요 과업**: 콘텐츠 관리 (페이지 복제/에디터), 사전 검색, 2단계 '나의 컬러 찾기' 인터랙티브 분기 퀴즈, 갤러리
> - **핵심 제약**: **워드프레스 제외**, 빠른 로딩 속도, 사내 비개발자 담당자 1인 운영, 소스코드 및 데이터 100% 발주사 귀속

---

## 로컬 개발

컬러 사전, 2단계 분기 퀴즈, 갤러리, 페이지 블록 편집·복제·초안/발행을 구현했습니다.
자체 디자인과 컬러 12개·이야기 10개·브랜드 4개·안내 5개·갤러리 6개의 데모 콘텐츠를 제공합니다.
설치, 실행, 환경변수, 검증 방법은 [로컬 개발 가이드](docs/05-local-development.md)를 확인하세요.

```sh
npx --yes pnpm@10.30.3 install --frozen-lockfile
# 새 환경에서 .env.example을 .env로 복사하고 비밀값 설정
docker compose -f compose.yaml up -d --build
```

홈: http://127.0.0.1:9080 · 관리자: http://127.0.0.1:9080/admin

Compose는 `dev.devfor.link`의 PostgreSQL과 MinIO를 사용합니다. `.env`에 접속 정보를 설정하며 공유 DB의 자동 스키마 변경은 기본적으로 꺼져 있습니다.

[관리자 사용 안내](docs/admin-manual.md) · [구현 및 검증 현황](docs/06-implementation-status.md)

## 📚 분석 및 기획 문서

- [01. 벤치마킹 분석 보고서 (유사 서비스 & UX 전략)](docs/01-benchmark-analysis.md)
  - Nippon Colors, Pantone Color Finder, 컬러 백과사전, 인터랙티브 컬러 성향 퀴즈 등 벤치마킹 및 기능별 UX 설계 방안
- [02. CMS 솔루션 조사 및 기술 스택 선정 보고서](docs/02-cms-evaluation.md)
  - Payload CMS (v3) vs Strapi (v5) vs Directus 비교 분석, Ghost/Webflow 제외 사유, 최종 권장 아키텍처 및 인프라 설계
- [03. 시스템 아키텍처 및 개발 설계 문서](docs/03-development-design.md)
  - Next.js 15 + Payload CMS v3 일체형 모놀리스 아키텍처, 데이터 모델(컬렉션), 4대 핵심 기능 상세 구현 명세
- [04. WBS 태스크 분할 및 작업 명세서](docs/04-task-breakdown.md)
  - 6개 모듈 및 24개 세부 Task 정의, 인수 조건(Acceptance Criteria), 배포/인수인계 일정 계획

---

## 🛠️ 권장 기술 스택

- **Core Framework**: [Next.js 15](https://nextjs.org/) (App Router, React 19, TypeScript)
- **CMS & Admin**: [Payload CMS v3](https://payloadcms.com/) (Next.js 일체형 Headless CMS, Lexical 에디터)
- **Database**: PostgreSQL 16
- **Object Storage**: [MinIO](https://min.io/) (자체 호스팅 S3 호환 분산 오브젝트 스토리지, `@payloadcms/storage-s3`)
- **Styling & UI**: Tailwind CSS, Framer Motion, Lucide Icons, Shadcn UI
- **Infrastructure**: Docker Compose (App + Nginx), 외부 PostgreSQL 및 MinIO
