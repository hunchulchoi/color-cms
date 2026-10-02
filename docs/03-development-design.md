# 콘텐츠·문화 반응형 웹사이트 및 CMS 개발 설계 문서 (System Design & Architecture)

> **프로젝트 식별자**: Wishket 158859  
> **프로젝트명**: 콘텐츠·문화 사이트 반응형 웹 개발 및 CMS 구축  
> **핵심 기술 스택**: Next.js 15 (App Router, TypeScript) + Payload CMS v3 + PostgreSQL + Tailwind CSS + Framer Motion  
> **작성 일자**: 2026-10-02  

---

## 1. 시스템 아키텍처 (System Architecture)

### 1-1. 전체 구성도 (Single Monolith Architecture)

본 프로젝트는 발주사의 **"워드프레스 제외", "사내 비개발자 1인 운영", "초고속 로딩", "100% 소스코드 및 데이터 소유권 귀속"** 원칙을 위해 프론트엔드와 어드민 CMS가 결합된 **Next.js + Payload CMS v3 일체형 모놀리스**로 설계합니다.

```mermaid
flowchart TB
    subgraph ClientDevice["사용자 / 브라우저 환경"]
        Mobile["모바일 웹 (360px~768px)"]
        Tablet["태블릿 웹 (768px~1024px)"]
        Desktop["PC 데스크톱 (1024px~1920px)"]
    end

    subgraph CDN_Nginx["인프라 & 리버스 프록시"]
        Nginx["Nginx (SSL Termination / HTTP/2)"]
    end

    subgraph AppMonolith["Next.js 15 + Payload CMS v3 (Node.js Container)"]
        subgraph FrontendLayer["프론트엔드 (Next.js App Router)"]
            Router["App Router (SSG / ISR / RSC)"]
            StaticPages["30개 반응형 템플릿 (/pages)"]
            DictPage["사전 검색 & 상세 (/dictionary)"]
            QuizEngine["'나의 컬러 찾기' 퀴즈 (/my-color)"]
            GalleryView["이미지 갤러리 (/gallery)"]
        end

        subgraph PayloadLayer["CMS & Admin (/admin)"]
            AdminUI["Payload Admin Panel (Lexical 에디터)"]
            LocalAPI["Payload Local API (초고속 내부 In-Memory 호출)"]
            AuthSystem["CMS 관리자 인증 (JWT / HttpOnly Cookie)"]
        end
    end

    subgraph StorageLayer["영속성 스토리지 (Data & Object Storage)"]
        DB[(PostgreSQL 16 DB)]
        MinIO["MinIO S3-호환 오브젝트 스토리지 (Media Bucket)"]
    end

    ClientDevice <-->|HTTPS| Nginx
    Nginx <-->|Port 3000| AppMonolith
    Nginx <-->|Port 9000 (Media Proxy)| MinIO

    Router <--> LocalAPI
    AdminUI <--> LocalAPI
    LocalAPI <--> DB
    AdminUI <-->|@payloadcms/storage-s3| MinIO
```

### 1-2. 성능 및 로딩 속도 최적화 전략
* **RSC(React Server Components) & SSG(Static Site Generation)**:
  * 30개 기본 페이지와 사전/블로그 콘텐츠는 빌드 시 HTML로 사전 렌더링(Static Generation)되어 CDN 및 캐시에서 **0.2초 이내 무지연 응답**.
* **On-Demand ISR (Incremental Static Regeneration)**:
  * 관리자가 어드민에서 글, 사전 항목, 퀴즈 룰을 수정하고 '저장' 버튼을 누르면 `revalidatePath()`를 트리거하여 백그라운드에서 해당 페이지만 0.5초 내에 자동 갱신.
* **Next/Image 반응형 최적화**:
  * 업로드된 원본 이미지를 디바이스 해상도에 맞춰 WebP/AVIF로 자동 변환 및 지연 로딩(Lazy Loading).

---

## 2. 데이터베이스 스키마 및 Payload 컬렉션 설계

```mermaid
erDiagram
    USERS ||--o{ POSTS : creates
    CATEGORIES ||--o{ POSTS : categorizes
    TAGS ||--o{ POST_TAGS : maps
    POSTS ||--o{ POST_TAGS : includes
    
    DICTIONARY_ITEMS ||--o{ RELATED_LINKS : contains
    
    QUIZ_QUESTIONS ||--o{ QUIZ_OPTIONS : has
    QUIZ_OPTIONS ||--o{ QUIZ_RULES : branches_to
    QUIZ_RULES ||--|| DICTIONARY_ITEMS : maps_to_color

    GALLERY_CATEGORIES ||--o{ GALLERIES : groups
    GALLERIES ||--o{ MEDIA : displays
```

### 2-1. `Pages` (페이지 템플릿 및 사용자 생성 페이지)
* **목적**: 약 30페이지에 달하는 개별 디자인 화면을 일러스트레이터 시안과 1:1로 매핑하고, 관리자가 **원클릭 복제(Duplicate)**하여 새로운 페이지를 생성할 수 있도록 지원.
* **주요 필드**:
  * `title`: string (페이지 제목)
  * `slug`: string (URL 슬러그, unique, 예: `/about`, `/brand-story`)
  * `layoutType`: select (`layout-hero-grid`, `layout-split-article`, `layout-visual-showcase`, `layout-timeline` 등 디자인 시안 기반 템플릿 타입)
  * `blocks`: array of blocks
    * `HeroBlock`: 헤드라인, 서브타이틀, 배경 이미지/컬러
    * `RichTextBlock`: Lexical 기반 서식 있는 텍스트
    * `MediaBlock`: 단일/다중 이미지, 캡션, 비디오 임베드 (YouTube, Vimeo, MP4)
    * `OutlinkBlock`: 외부 참고 링크 버튼 및 카드
  * `seo`: metaTitle, metaDescription, ogImage

### 2-2. `Dictionary` (사전 검색 항목)
* **목적**: 키워드/단어 검색 시 해당 단어의 컬러 코드값, 설명문, 연관 외부 자료를 표출.
* **주요 필드**:
  * `term`: string (단어/키워드명, 예: "피치 블러썸", "심해의 청록")
  * `aliases`: array of strings (동의어/연관 검색어, 예: ["Peach", "복숭아색", "산호색"])
  * `colorCode`:
    * `hex`: string (예: `#F88379`)
    * `rgb`: string (예: `248, 131, 121`)
    * `cmyk`: string (예: `0, 47, 51, 3`)
  * `summary`: string (한 줄 요약)
  * `description`: richText (상세 설명 및 문화적/역사적 의미)
  * `relatedLinks`: array of objects
    * `title`: string (자료명)
    * `url`: string (외부 이동 링크)
    * `sourceName`: string (출처, 예: "국립현대미술관", "팬톤 아카이브")
  * `featuredImage`: upload (선택적 대표 이미지)

### 2-3. `QuizQuestions` & `QuizRules` ('나의 컬러 찾기' 분기 엔진)
* **목적**: Q1(4~7개 선택지) → 선택에 따른 동적 Q2 문항/선택지 → 최종 결과 컬러 연결.
* **주요 필드**:
  * **Question 1 (`quiz_q1`)**:
    * `prompt`: string ("당신이 가장 편안함을 느끼는 시간대는 언제인가요?")
    * `options`: array
      * `id`: string (`opt_1_1` ~ `opt_1_7`)
      * `label`: string ("새벽의 고요", "정오의 활기", "황혼의 노을" 등)
      * `iconOrImage`: upload
  * **Question 2 분기 규칙 (`quiz_rules`)**:
    * `q1OptionId`: string (Q1의 선택지 ID)
    * `q2Prompt`: string ("그 시간대에 주로 마주하고 싶은 풍경은 무엇인가요?")
    * `q2Options`: array
      * `id`: string (`opt_2_1` ~ `opt_2_5`)
      * `label`: string ("탁 트인 바다", "울창한 숲", "포근한 서재")
      * `resultColor`: relationship to `Dictionary` (결과로 매핑될 사전 컬러 레코드)
      * `resultMessage`: text (맞춤형 성향 메시지)

### 2-4. `Galleries` & `Media` (갤러리 및 미디어 라이브러리)
* **주요 필드**:
  * `title`: string
  * `category`: relationship to `GalleryCategories`
  * `images`: array of uploads (다중 고화질 이미지)
  * `caption`: text
  * `tags`: array of strings

---

## 3. 핵심 기능별 상세 구현 명세

### 3-1. 사전 검색 기능 (Instant Search Engine)
* **UX 흐름**:
  1. 헤더 또는 메인 화면의 검색 인풋에 키워드 타이핑.
  2. 300ms Debounce 후 클라이언트 캐시 또는 Next.js Server Action(`searchDictionary(query)`) 호출.
  3. 실시간 자동완성 레이어에 일치하는 단어와 대표 컬러 원형 칩 노출.
  4. 엔터 입력 또는 클릭 시 `/dictionary/[term-slug]` 상세 페이지로 이동.
* **상세 페이지 구성**:
  * 상단: 풀스크린 컬러 배너 또는 대형 컬러 스와치 (클릭 시 HEX 코드 클립보드 복사 토스트 팝업).
  * 중단: 단어 의미 및 감성 스토리텔링 텍스트.
  * 하단: 연관 외부 링크 카드 그리드 (새 탭 열기 `target="_blank" rel="noopener"`).

### 3-2. '나의 컬러 찾기' 2단계 분기 퀴즈 엔진
* **상태 머신 (Client State Machine)**:
  * `step: 'intro' | 'q1' | 'q2' | 'calculating' | 'result'`
  * `selectedQ1: string | null`
  * `selectedQ2: string | null`
* **인터랙션 및 트랜지션**:
  * Framer Motion을 사용한 좌/우 카드 슬라이드 트랜지션.
  * Q1 선택 완료 시 0.4초 딜레이 후 Q2 카드가 부드럽게 등장.
  * Q2 선택 완료 시 1.5초간의 "나만의 컬러 분석 중..." 로딩 애니메이션 노출 후 결과 화면 진입.
* **결과 카드 공유**:
  * Web Share API 지원 (모바일 네이티브 공유창).
  * 링크 복사 및 카카오톡 공유 메타태그(OG Tag) 동적 생성.

### 3-3. 비개발자 운영 에디터 (Duplicate & Block Content)
* **원클릭 페이지 복제**:
  * 관리자 화면에서 기존 페이지 목록 중 원하는 디자인 템플릿의 `Duplicate` 버튼 클릭.
  * 원본 레이아웃 블록 구조가 그대로 유지된 사본 생성.
* **안전한 콘텐츠 편집**:
  * 텍스트와 이미지만 입력 폼 형태로 수정 가능하도록 제한하여, 비개발자 직원이 CSS나 HTML 구조를 망가뜨리지 않도록 보호.

---

## 4. 인프라, 스토리지 및 배포 아키텍처

* **오브젝트 스토리지 (MinIO S3 Compatible)**:
  * **자체 호스팅 분산 스토리지**: 외부 유료 클라우드(AWS S3 등) 구독 없이 완전 무료로 서버 내부에서 운영.
  * **Payload 연동**: `@payloadcms/storage-s3` 플러그인을 사용하여 S3 표준 API(`s3Client`, `forcePathStyle: true`, `endpoint: http://minio:9000`)로 업로드 처리.
  * **미디어 보안 & 서빙**: Nginx 캐싱 프록시 또는 Next.js Image Optimization 파이프라인을 통해 공개 미디어 URL(`/media/*`)로 고속 서빙.
* **단일 Docker Compose 환경**:
  * `app`: Next.js 15 + Payload CMS v3 (Node.js 22 LTS)
  * `db`: PostgreSQL 16 Alpine (자동 데이터 백업 볼륨 마운트)
  * `minio`: MinIO 고성능 S3 호환 오브젝트 스토리지 (미디어 버킷 및 데이터 볼륨)
  * `nginx`: 리버스 프록시, 미디어 캐시, Let's Encrypt SSL 자동 갱신
* **소스코드 및 데이터 소유권 귀속**:
  * 발주사 명의의 Git 저장소(GitHub / GitLab / 개인 Git 서버)에 100% 소스코드 커밋.
  * `.env.example`, `docker-compose.yml`, DB 초기 마이그레이션 스크립트, MinIO 버킷 초기화 스크립트, 관리자 매뉴얼이 포함되어 다른 개발사에서 `docker compose up -d` 한 줄로 5분 내 복원 가능.
