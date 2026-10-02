# Color CMS (콘텐츠·문화 반응형 웹사이트 & CMS)

> **위시켓 158859 프로젝트**  
> - **범위**: 약 30페이지 반응형 웹 퍼블리싱 (디자인 시안 제공) + 관리자 CMS 개발 + 배포  
> - **주요 과업**: 콘텐츠 관리 (페이지 복제/에디터), 사전 검색, 2단계 '나의 컬러 찾기' 인터랙티브 분기 퀴즈, 갤러리  
> - **핵심 제약**: **워드프레스 제외**, 빠른 로딩 속도, 사내 비개발자 담당자 1인 운영, 소스코드 및 데이터 100% 발주사 귀속  

---

## 📚 분석 및 기획 문서

- [01. 벤치마킹 분석 보고서 (유사 서비스 & UX 전략)](docs/01-benchmark-analysis.md)
  - Nippon Colors, Pantone Color Finder, 컬러 백과사전, 인터랙티브 컬러 성향 퀴즈 등 벤치마킹 및 기능별 UX 설계 방안
- [02. CMS 솔루션 조사 및 기술 스택 선정 보고서](docs/02-cms-evaluation.md)
  - Payload CMS (v3) vs Strapi (v5) vs Directus 비교 분석, Ghost/Webflow 제외 사유, 최종 권장 아키텍처 및 인프라 설계

---

## 🛠️ 권장 기술 스택

- **Core Framework**: [Next.js](https://nextjs.org/) (App Router, React 19, TypeScript)
- **CMS & Admin**: [Payload CMS v3](https://payloadcms.com/) (Next.js 일체형 Headless CMS)
- **Styling & UI**: Tailwind CSS, Framer Motion, Lucide Icons, Shadcn UI
- **Database**: PostgreSQL (Prisma / Drizzle ORM 또는 Payload 내장 Postgres 어댑터)
- **Infrastructure**: 단일 Docker 컨테이너 배포 (Vercel 또는 저비용 VPS)
