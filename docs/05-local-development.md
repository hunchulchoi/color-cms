# 로컬 개발 및 운영 준비

Next.js 15 / React 19 / Payload 3 / PostgreSQL 16 / MinIO 기반으로 구현했다. 시안과 원고가 없어 사용자 요청에 따라 ‘색의 기록’ 디자인과 데모 콘텐츠를 제작했다.

## 새 환경에서 실행

Node.js 22 이상, Docker, pnpm 10.30.3이 필요하다. 기존 `.env`를 덮어쓰지 않는다.

```sh
npx --yes pnpm@10.30.3 install --frozen-lockfile
cp .env.example .env
# .env에 dev.devfor.link의 DB 및 스토리지 접속 정보를 설정한다.
docker compose -f compose.yaml up -d --build
```

웹 http://127.0.0.1:9080 · 관리자 http://127.0.0.1:9080/admin

Compose는 로컬 DB/MinIO를 만들지 않는다. PostgreSQL은 `dev.devfor.link:5432`, MinIO S3 API는 `http://dev.devfor.link:9000`을 사용한다. 계정·DB명·버킷은 `.env`에 지정한다. 기존 `.env`는 보존한다.

`PAYLOAD_DB_PUSH=false`가 기본값이다. 공유 DB에서는 자동 스키마 변경을 켜지 않는다. 스키마 변경 전 DB를 백업하고 등록된 마이그레이션을 적용한다. 새 빈 DB에서는 `pnpm payload migrate`로 테이블을 생성한다. 기존 DB에서는 먼저 `payload_migrations` 기록을 확인해 이미 적용된 초기 마이그레이션을 재실행하지 않는다.

관리자 첫 접속 시 최초 계정을 생성한다. 모든 관리자 계정에 콘텐츠 관리 권한이 부여되며 공개 API 쓰기는 차단된다. 최초 등록 이후 일반 공개 회원가입은 제공하지 않는다.

테이블 마이그레이션을 적용한 뒤 데모 데이터를 추가한다. 공유 DB에 데모 콘텐츠가 이미 있으면 다시 시드할 필요가 없다.

```sh
npx --yes pnpm@10.30.3 seed:demo
```

시드는 동일 slug의 기존 콘텐츠를 덮어쓰지 않는다. 컬러 12개, 브랜드 4개, 이야기 10개, 안내 5개, 갤러리 6개, Q1 4선택 × Q2 2선택의 퀴즈를 추가한다. 데모 이미지 원본은 `public/art`에 있고 업로드된 PNG와 WebP 썸네일은 MinIO에 저장된다.

## 이 작업 환경

사용자 요청에 따라 `.env`의 원격 개발 DB/MinIO를 사용한다. 앱 소스는 컨테이너 `/app`에 연결되어 코드 변경을 개발 서버가 반영한다. 컨테이너 의존성과 `.next`는 별도 볼륨에 저장된다. 환경변수가 바뀌면 `docker compose -f compose.yaml up -d app`으로 앱을 다시 만든다.

같은 `.next`를 공유하는 개발 서버와 빌드를 동시에 실행하지 않는다.

`INTERNAL_SERVER_URL`은 서버가 사이트 공유 이미지 원본을 가져올 때 사용하는 앱 내부 주소다. Compose에서는 `http://127.0.0.1:3100`으로 지정하며, 방문자용 canonical/metadata 주소는 `NEXT_PUBLIC_SERVER_URL`을 사용한다.

개발 Compose는 데모 로그인을 켜고 `demo@colorarchive.local` / `demo1234` 계정을 기본 제공한다. 계정이 필요하면 `docker compose exec app pnpm payload run scripts/create-demo-admin.ts`로 생성하거나 갱신한다. 관리자 로그인 화면의 데모 버튼은 이 기능이 켜졌을 때만 보인다. `ENABLE_DEMO_LOGIN=false`로 끌 수 있다. 운영 배포는 `docker-compose.yml`의 동일한 변수로 제어한다.

## CMS-801~804 공통 설정 적용 기록 (2026-10-06)

사이트 설정·상단 메뉴·푸터와 각 버전 테이블을 다음 순서로 원격 개발 DB에 추가했다.

1. `20261006_031015_cms_site_settings`
2. `20261006_031727_cms_navigation`
3. `20261006_032237_cms_footer_settings`

매 단계 전체 DB를 백업하고 트랜잭션에서 기존 `pages`·`_pages_v`의 모든 컬럼을 비교했다. 기존 페이지 24개와 버전 24개는 보존했다. 적용 SQL·결과·`before.dump`는 `/private/tmp/color-cms-backups/20261006-site-settings/`, `20261006-navigation/`, `20261006-footer-settings/`에 있다. 작업용 임시 백업이므로 장기 백업 위치에 별도 보관해야 한다.

마이그레이션 후 `pnpm seed:site`, `pnpm seed:navigation`, `pnpm seed:footer`로 기존 브랜드·메뉴·안내 링크를 초기 발행본으로 등록했다. 세 시드는 기존 설정이 있으면 덮어쓰지 않는다. 푸터 시드는 기존 안내 문서가 빠져 있으면 중단하며 문서 연결을 먼저 정리해야 한다. 기존 DB에서 마이그레이션 기록을 무시한 전체 재실행이나 `down`을 수행하지 않는다. 복구 실행 및 브라우저 운영 검수는 이번 단계에서 수행하지 않았다.

## CMS-901~903 홈 초안 이전 기록 (2026-10-06)

홈 전용 요소는 기존 `visualContent` JSON에 저장하므로 새 DB 컬럼이나 스키마 마이그레이션은 없다. 공개 기본 홈과 관리자 미리보기는 같은 홈 섹션 렌더러를 사용한다. 새 환경의 `seed:screens`는 홈을 기존 디자인의 6개 섹션으로 초안 생성한다.

기존 환경은 DB 전체 백업 후 `pnpm seed:home`을 실행한다. 기존 홈이 수정되지 않은 M7 초기 초안과 일치할 때만 새 섹션으로 이전한다. 이미 수정됐거나 발행된 홈은 덮어쓰지 않는다. 기존 문서의 설정·SEO는 유지하고, 자동 발행하지 않는다.

이번 백업과 기록은 `/private/tmp/color-cms-backups/20261006-home-sections/`의 `before.dump`, `home-before.json`, `non-home-before.json`, `non-home-after.json`, `applied.log`에 있다. 홈을 제외한 기존 페이지의 모든 컬럼은 이전 전후 동일했다. 문서 수 24개는 유지했고 홈 초안 버전 1개가 추가되어 전체 버전은 25개다. 최신 홈 초안은 버전 테이블에 6개 섹션으로 저장되어 있다. 기본 `pages` 행에 이전 내용이 남는 것은 Payload의 초안 저장 방식이며 공개 조회에 초안을 노출하지 않는다.

홈 추천 조회 `/api/home-collection`은 읽기 전용 POST다. 콘텐츠 종류·선정 방식·정렬·카테고리·표시 개수·선택 ID 형식을 검사하고 공개 문서만 조회한다. 수동 추천은 선택 순서를 유지하고 미발행/삭제 항목을 제외한다. 사이트 내부 버튼은 공개 문서 ID로 최신 URL을 계산한다. DB 비밀값과 인프라 환경변수는 홈 콘텐츠에 저장하지 않는다.

홈 기본 스타일의 코드 이전과 정적 검사를 수행했으며 실제 전후 화면 비교·반응형·발행·복구 검수는 별도로 남아 있다. 임시 백업은 장기 운영 백업 위치에 보관해야 한다.

## 검증

### CMS-1001 사전 화면 관리 체크포인트

사전 제목·배너와 검색/상세 문구는 `visualContent` JSON에 저장하므로 스키마 변경이 없다. 새 환경의 `seed:screens`는 사전 화면을 새 요소로 생성한다. 기존 환경은 승인된 DB 백업 후 `pnpm seed:dictionary`로 수정되지 않은 M7 초기 초안만 이전한다. 수정되거나 발행된 내용과 SEO를 보존하며 자동 발행하지 않는다.

이 체크포인트 시점에는 개발 DB 백업이 자동 승인 검토에서 거절되어 초안 이전을 보류했다. 이후 명시 승인 후 백업·이전을 완료했으며 아래 적용 기록에 정리했다. 단위 테스트 27개, 타입 검사, 린트(오류 0·기존 migration 경고 4개), 사전 PC/모바일 공개 회귀 2개가 통과했다. CMS 발행/복구 저장 통합 검수는 남아 있다. DB를 쓰는 검사는 격리된 테스트 DB에서 실행한다.

### CMS-1002 퀴즈 문구·이미지 체크포인트

퀴즈 요소의 `quizUI` 및 시작/분석/결과/공유 이미지 설정은 기존 JSON에 저장하며 DB 스키마 변경이 없다. 기존 퀴즈 초안을 열면 기본 문구로 표시된다. 저장/발행 검증에서 문구 길이와 이미지 MIME을 검사한다. 공유 이미지에 Nanum Gothic OFL 글꼴을 번들하여 외부 글꼴 요청 없이 한국어를 렌더링한다. 라이선스는 `public/fonts/OFL-NanumGothic.txt`에 있다.

단위 테스트 40개와 PC/모바일 퀴즈/공유 회귀 4개가 통과했다. 브라우저에서 각각 8개 결과 경로와 재방문, 본문/metadata 일치, PNG 1200×630 생성, 공유 링크 복사를 확인했다. 공개 공유 이미지의 한글/색명/메시지/HEX를 시각 확인했다. 공유 DB 쓰기는 수행하지 않았다. CMS 사용자 지정 설정의 실제 저장·발행·복구 통합 검수는 격리 DB에서 추가 수행해야 한다.

### CMS-1003 질문·분기 작성 체크포인트

관리자 UI 필드만 추가하므로 DB 스키마 변경은 없다. 새 선택지 기본값과 서버 `beforeValidate`에서 연결 키를 생성하며 기존 행 ID의 키를 보존한다. 이름·순서 변경은 키를 바꾸지 않고 기존 키 변경/중복은 거절한다. 질문을 선택한 뒤 이름으로 첫 선택지를 고르고, 질문의 연결 요약으로 분기 누락·중복·미발행·결과 비공개를 확인한다. 분기 조회는 페이지를 끝까지 조회한다.

`@payloadcms/ui`를 Payload와 동일한 3.90.2 버전의 직접 의존성으로 등록하고 `generate:importmap`을 실행했다. 선택지 수 제한과 공개된 질문·컬러 검증을 유지한다. 새 자동 키·실제 hook·이름 선택 UI·요약·페이지 조회 테스트를 추가했다. 실제 관리자 신규 질문/분기 저장·발행 검수는 격리 DB에서 수행해야 한다. 공유 개발 DB는 변경하지 않았다.

### CMS-1004 운영 퀴즈 선택·복제 체크포인트

완성도 조회를 공통 서비스로 분리하고 공개 질문·분기·결과 조건 및 전체 페이지 조회를 명시했다. 최근 10개 조회 상한을 제거했다. 새 시각 편집 화면의 퀴즈는 완성된 공개 퀴즈를 명시 선택해야 발행할 수 있다. CMS 발행본이 없는 기존 화면의 fallback은 생성 순서상 첫 완성 퀴즈를 사용하여 새 질문 추가로 바뀌지 않게 했다.

관리자 전용 `GET /api/quiz-questions/ready`는 완성된 공개 목록을 반환한다. `POST /api/quiz-questions/:id/clone`은 질문·분기를 같은 DB 트랜잭션에서 새 주소의 초안으로 복제한다. 트랜잭션을 시작할 수 없으면 복제를 실행하지 않고, 일부 저장 오류는 전체 rollback한다. 원본과 선택지 키는 유지한다. 단일 질문의 기본 복제는 사용하지 않고 이 복제 버튼을 제공한다. DB 스키마 변경 및 공유 DB 쓰기는 없다. 복제 저장·운영 전환·rollback 통합 검수는 격리 DB에서 추가 수행해야 한다.

### CMS-1005 갤러리·이야기 화면 체크포인트

제목·배너·목록 문구·카테고리 우선순위는 기존 `visualContent` JSON에 저장하므로 스키마 변경이 없다. 공개 기본 화면도 CMS와 같은 제목/목록 렌더러를 사용한다. 선별 목록의 지정 순서·검색/분류 필터·페이지 이동을 함께 적용하며, 지정 순서에서 빈 선택은 빈 결과다. 페이지당 1~48개는 전체 등록 한도가 아니다. URL 검색어·분류·페이지와 기존 분류 이름 링크를 지원하고, 실패한 검색을 같은 검색어로 다시 제출할 수 있다.

새 환경의 `seed:screens`는 갤러리·이야기를 새 제목/목록 요소로 초안 생성한다. 기존 환경의 `pnpm seed:listings`는 수정되지 않은 M7 초기 초안만 이전한다. 편집한 내용·발행본·SEO·root 설정은 보존하며 자동 발행하지 않는다. 이 체크포인트 시점에는 개발 DB 백업 승인 대기로 시드를 실행하지 않았다. 이후 명시 승인 후 원격 DB의 초기 초안만 이전했다. MinIO 변경은 없다.

단위 테스트 72개, 타입 검사, 린트(오류 0·기존 migration 경고 4개), 변경 파일 포맷 검사가 통과했다. 공개 브라우저 PC·모바일 17개를 확인했으며 모바일 화면 크기 중복 검사 1개는 건너뛰었다. 전체 브라우저 실행 중 Next.js 개발 서버의 메모리 임계치 자동 재시작과 겹친 이야기 진입 검사 1개가 `ERR_EMPTY_RESPONSE`로 중단되었다. 전체 실행 16개 통과/1개 실패/1개 건너뛰기 후 중단된 검사 1개를 별도 실행해 통과했다. 실제 CMS 저장·발행·복구는 격리 DB에서 추가 검수해야 한다. Plane 체크포인트 기록은 사용자 명시 승인 후 기존 이슈·M10 모듈·계획 페이지에 반영했다.

```sh
npx --yes pnpm@10.30.3 lint
npx --yes pnpm@10.30.3 typecheck
npx --yes pnpm@10.30.3 build
npx --yes pnpm@10.30.3 test:browser
npx --yes pnpm@10.30.3 test:content
npx --yes pnpm@10.30.3 test:admin
npx --yes pnpm@10.30.3 test:smoke
```

브라우저 검사는 별도로 실행 중인 3100번 앱과 설치된 Google Chrome을 사용한다. CMS 통합 검사는 임시 문서를 만들고 삭제하므로 테스트 전용 DB에서만 실행한다. DB를 변경하는 검사와 브라우저 검사를 동시에 실행하지 않는다. 브라우저 결과는 `test-results`에 저장된다.

이 작업 환경의 Payload 검사에는 `NODE_ENV=production node --env-file=.env.test.local node_modules/payload/bin.js run scripts/test-content.ts`처럼 환경 파일을 명시한다. production 모드는 자동 스키마 변경을 막는다.

PC 시각 편집기 회귀 검사는 `NODE_ENV=production SMOKE_BASE_URL=http://127.0.0.1:3101 node --env-file=.env.test.local node_modules/payload/bin.js run scripts/test-editor-regressions.ts`로 실행한다. 테스트 서버·DB는 로컬 전용이어야 하고 Chrome이 설치되어 있어야 한다. 쿠키 인증을 검사하므로 앱 빌드와 실행의 `NEXT_PUBLIC_SERVER_URL`은 검사 서버 주소와 같아야 한다. 기존 앱이 실행 중이면 별도 디렉터리에서 빌드해 `.next` 충돌을 피한다.

## M10 기능 화면 초안 적용 기록 (2026-10-06)

사용자의 명시 승인 후 원격 `dev.devfor.link` 개발 DB 전체를 백업하고 `seed:dictionary`, `seed:listings`를 순서대로 실행했다. 수정되지 않은 M7 사전·갤러리·이야기 초기 초안 3개만 새 제목/배너 및 문구 설정으로 이전했다. 자동 스키마 변경은 비활성화했고 자동 발행하지 않았다. MinIO와 미디어는 변경하지 않았다.

서버 PostgreSQL은 18.6이다. 최초 PostgreSQL 16 백업 도구는 버전 불일치로 실패했으며 파일은 0바이트였다. 설치된 PostgreSQL 18 도구로 다시 백업했고 `pg_restore -l`로 아카이브 목록을 읽었다. 백업 파일은 315,685바이트다. 실제 별도 DB 복구는 수행하지 않았다.

자료는 `/private/tmp/color-cms-backups/20261006-m10-screen-drafts/`의 `before.dump`, `dump-list.txt`, `before.json`, `after.json`, `verification.json`, `applied.log`에 있다. 비밀값과 DB 콘텐츠를 콘솔이나 Plane에 전송하지 않았다. 이는 작업용 임시 백업이며 장기 백업 위치에 별도로 보관해야 한다.

페이지 24개는 유지됐고 버전 25개에서 28개로 증가했다. 다른 페이지·버전의 모든 컬럼과 기존 버전 내용은 전후 동일했다. 대상 세 화면의 관리 설정·root·SEO·발행 상태를 보존했고 최신 초안의 요소는 각각 `ScreenHeading + ColorSearch/GalleryFeed/PostFeed`다. Payload가 초안을 버전 테이블에 저장하므로 기본 `pages` 행에는 이전 내용이 남을 수 있다. 담당자가 관리자에서 초안을 확인하고 발행해야 공개 화면을 바꾼다.

Plane의 CMS-1001~1005 이슈·M10 모듈·계획 페이지에 6개 구현/수정 체크포인트를 반영하고 다시 조회해 저장을 확인했다. 이번 적용 기록도 별도 체크포인트로 추가한다. 실제 관리자 폼·사용자 지정 이미지·production 캐시·담당자 인수 검수가 남아 이슈/모듈은 In Progress로 유지한다.

## 격리 CMS 저장·발행·복구 검사

`infra/compose.cms-test.yaml`은 공유 개발 DB와 MinIO에 연결하지 않는 별도 검사 환경이다. 3101번 앱, `color_cms_tdd` PostgreSQL DB, 임시 메모리의 DB/`.next`를 사용한다. 미디어 업로드는 수행하지 않으며 S3 주소를 사용하지 않는 로컬 포트로 지정한다. DB는 컨테이너를 제거하거나 재시작하면 사라진다. 원격 DB를 복제하지 않고 검사 전용 콘텐츠를 만든다. 의존성 볼륨은 기존 앱에서 읽기 전용으로 재사용한다.

먼저 기존 앱의 node_modules 볼륨 이름을 확인하고 `CMS_TEST_DEPENDENCIES_VOLUME`으로 지정한다. 값은 비밀값이 아니다. `.env`와 별도의 환경 파일을 `--env-file`로 지정한다.

```sh
docker inspect color-cms-app-1 --format '{{range .Mounts}}{{if eq .Destination "/app/node_modules"}}{{.Name}}{{end}}{{end}}'
# 별도 환경 파일: CMS_TEST_DEPENDENCIES_VOLUME=<위 볼륨 이름>
docker compose --env-file /private/tmp/color-cms-integration.env -f infra/compose.cms-test.yaml up -d db
docker compose --env-file /private/tmp/color-cms-integration.env -f infra/compose.cms-test.yaml run --rm -e PAYLOAD_DB_PUSH=true -e CMS_TEST_PHASE=setup app pnpm test:cms-integration
docker compose --env-file /private/tmp/color-cms-integration.env -f infra/compose.cms-test.yaml up -d app
docker compose --env-file /private/tmp/color-cms-integration.env -f infra/compose.cms-test.yaml exec -T app pnpm test:cms-integration
docker compose --env-file /private/tmp/color-cms-integration.env -f infra/compose.cms-test.yaml down
```

### 2026-10-06 통합 검사 체크포인트

실제 발행 검사에서 Puck의 내부 `puck` 콜백이 FeatureServer를 통해 클라이언트에 전달되어 CMS 사전 발행 화면이 500을 반환하는 실패를 확인했다. 직렬화 회귀 테스트가 먼저 실패하는 것을 확인한 뒤, 저장된 기능 설정만 골라 전달하도록 수정했다. 편집기 객체를 변경하지 않고 URL 검색어·문구·이미지 설정을 보존한다.

격리 DB에서 인증·비인증 차단, 질문/분기 자동 키 생성·이름/순서 변경 시 키 보존, 완성 퀴즈 조회, 사전/갤러리/이야기/퀴즈의 초안 저장→발행→수정 초안→재발행→이전 버전 초안 복원→확인 후 발행을 검사했다. 각 단계의 실제 공개 HTML과 사전 상세/퀴즈 결과 문구를 확인했다. 초안 저장·복원은 기존 공개본을 유지했다.

퀴즈 일괄 복제는 새 주소·새 선택지 행 ID·질문/4개 분기 초안 상태·연결 키·원본/기존 결과 URL을 검사했다. 격리 PostgreSQL에 임시 트리거를 설치해 복제 중간에 오류를 일으킨 뒤 질문/선택지/분기/버전의 8개 테이블 건수가 변하지 않는 것을 확인했다. 트리거는 검사 후 제거하고 생성한 테스트 콘텐츠도 삭제한다.

전체 단위 테스트 73개, 타입·포맷 검사 통과, 린트 오류 0·기존 migration 경고 4개다. 검사 스크립트에 원격 DB 주소를 주면 연결 전에 거절하는 실패 경로도 확인했다.

현재 결과는 개발 서버의 HTTP/DB 통합 검사다. 추가로 실제 포스트 선별 순서·카테고리 우선순위·검색/분류 후 페이지 이동·빈 선택·공개 목록 링크, 복제한 질문/분기의 발행→운영 퀴즈 교체→원본 결과 URL 보존도 통과했다. 생성한 페이지·사전·질문·분기·계정은 검사 후 제거했다. 실제 관리자 폼 조작, 사용자 지정 이미지 업로드/공유, production 캐시, 비개발자 사용성 검수는 별도다. 원격 DB 백업/초안 이전과 Plane 기록 전송은 구체적 승인 요청에 대한 사용자 명시 승인 후 완료했다.

## 배포 준비와 제한

현재 Compose의 app 서비스는 개발 서버용이며 app/nginx 컨테이너를 실행했다. 운영 배포 전에 프로덕션 이미지, DB migration, 백업 및 복구 절차를 준비해야 한다.

운영에서는 `NEXT_PUBLIC_SERVER_URL`에 실제 HTTPS 도메인을 설정하고 강한 비밀값 및 제한된 스토리지 계정을 사용한다. 비밀번호 재설정 이메일을 보내려면 SMTP 어댑터가 필요하다. 현재 이메일 서비스는 연결하지 않았다. 실 도메인, TLS 인증서, 발주사 저장소 이관은 아직 수행하지 않았다.

콘텐츠와 미디어는 원격 개발 서버에 저장된다. 앱 Compose 볼륨에는 의존성과 빌드 캐시만 있다. DB와 MinIO 오브젝트를 함께 백업해야 한다.

## CMS-702 데이터 이전 기록 (2026-10-06)

`20261006_023152_cms_page_types`는 기존 문서에 종류·기능 화면 키·포스트 카테고리 관계만 추가한다. 일반 페이지 9개와 포스트 10개로 분류했고, 버전 19개와 기존 문서 필드 전체를 트랜잭션 안에서 비교해 보존했다. 포스트 카테고리 4개를 생성했다. 이전 기록은 DB의 `payload_migrations`에 남긴다.

이번 적용 전 전체 PostgreSQL 백업은 `/private/tmp/color-cms-backups/20261006-page-types/before.dump`에 있다. 이는 작업용 임시 백업이므로 장기 운영 백업 위치로 옮겨 보관해야 한다. 적용 SQL과 결과는 같은 폴더에 있다.

되돌릴 때는 앱을 중지하고 먼저 별도 DB에 백업을 복구한다. 새 유형·카테고리 관계를 제거하는 `down`은 원래 콘텐츠 컬럼을 보존하지만, 이전 후 새로 편집한 분류 정보는 제거한다. 공유 DB에서 자동으로 실행하지 않는다. 이번 작업에서는 복구 실행 및 자동화 테스트를 수행하지 않았다.

## 관리자 GUI·메뉴 밀도 개선 (2026-10-06)

대시보드에 기능 화면 5개의 시각적인 바로가기를 추가하고 기본 관리 그룹을 PC 3열·모바일 2열(360px 이하 1열)로 배치했다. 기존 메뉴 12개, 생성 권한, 잠금 표시는 Payload 기본 컴포넌트가 처리한다. 사전 항목의 HEX 및 공통 디자인 색상에는 native color 입력과 기존 HEX 텍스트 입력을 함께 제공하며, 사전 목록에도 색상 견본을 표시한다. 사전의 단어명·URL 및 HEX/RGB/CMYK와 공통 디자인 색상을 PC에서는 가로 행으로 묶었다.

`pnpm test:admin-ui`는 데모 로그인이 활성화된 개발 서버와 로컬 Chrome이 필요하다. 1440px/390px에서 메뉴 행 배치·기존 메뉴 수·색상 선택기의 양방향 연동·빈 값/잘못된 코드 보존·사전 목록 견본·공통 색상 선택기·가로 넘침·브라우저 오류를 검사한다. 폼 변경은 저장하지 않는다. 스크린샷은 `output/playwright/`에 저장하며 Git에서 제외한다.

검수 결과: 위 Chrome 회귀 검사, 단위 테스트 74개, 타입 검사, 변경 코드 lint 및 포맷 검사가 통과했다. Plane `WK158859-74`로 등록하고 기존 M10 모듈에 연결했다. 이번 GUI 개선으로 M10 전체 인수 검수가 완료되는 것은 아니며, 기존 잔여 검수와 모듈 상태는 유지한다.


## 2026-10-26 보안 런타임 및 의존성

- Node.js 22.23.4와 Next.js 16.4.3을 사용한다. Payload 3.90.2의 공식 peer 범위는 Next.js 15.5를 제외하므로, 보안 패치가 있는 지원 버전 16으로 전환했다. 기존 번들러를 유지하기 위해 개발·배포 빌드에 `--webpack`을 명시한다. 라우트의 params/searchParams는 이미 Promise API를 사용한다.
- sharp 0.35.5, Monaco의 DOMPurify 3.4.17, Payload의 undici 7.30.1을 적용한다. sharp의 제거된 구식 API는 프로젝트에서 사용하지 않는다.
- Lexical/Puck의 HTML 변환은 Happy DOM 21.0.4로 제한해 보안 패치를 적용한다. TipTap HTML 3.31.4의 upstream peer 범위는 여전히 Happy DOM 20이므로, 이 소비자 한 곳에만 명시적인 peer 허용 예외를 두었다. 공식 지원 범위라는 의미는 아니다.
- 실제 배포 이미지의 Lexical 0.50.0과 Puck/TipTap HTML 변환 경로에서 한국어 문단·굵은 글꼴의 HTML 왕복 변환을 확인했다. Happy DOM 21의 외부 CSS·iframe 로드는 기본 비활성화이며, 서버 HTML 변환의 외부 리소스 로드에 의존하지 않는다. 예외는 upstream이 보안 버전을 허용하면 제거한다.
- 전체 Next.js 빌드와 운영 HTTP 상태 확인은 보안 이미지 재배포에서 검증한다.
