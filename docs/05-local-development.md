# 로컬 개발 및 운영 준비

Next.js 15 / React 19 / Payload 3 / PostgreSQL 16 / MinIO 기반으로 구현했다. 시안과 원고가 없어 사용자 요청에 따라 ‘색의 기록’ 디자인과 데모 콘텐츠를 제작했다.

## 새 환경에서 실행

Node.js 22 이상, Docker, pnpm 10.30.3이 필요하다. 기존 `.env`를 덮어쓰지 않는다.

```sh
npx --yes pnpm@10.30.3 install --frozen-lockfile
cp .env.example .env
# .env의 PAYLOAD_SECRET, DB 및 스토리지 비밀번호를 변경한다.
docker compose up -d db minio minio-init
npx --yes pnpm@10.30.3 dev
```

웹 http://127.0.0.1:3100 · 관리자 http://127.0.0.1:3100/admin · MinIO 콘솔 http://localhost:9001

관리자 첫 접속 시 최초 계정을 생성한다. 모든 관리자 계정에 콘텐츠 관리 권한이 부여되며 공개 API 쓰기는 차단된다. 최초 등록 이후 일반 공개 회원가입은 제공하지 않는다.

개발 서버를 한 번 실행해 테이블을 생성한 다음 데모 데이터를 추가한다.

```sh
npx --yes pnpm@10.30.3 seed:demo
```

시드는 동일 slug의 기존 콘텐츠를 덮어쓰지 않는다. 컬러 12개, 브랜드 4개, 이야기 10개, 안내 5개, 갤러리 6개, Q1 4선택 × Q2 2선택의 퀴즈를 추가한다. 데모 이미지 원본은 `public/art`에 있고 업로드된 PNG와 WebP 썸네일은 MinIO에 저장된다.

## 이 작업 환경

기존 `.env`를 보존하기 위해 별도의 무시된 `.env.test.local`로 로컬 DB/MinIO를 사용했다. 재실행 시 다음 명령을 사용한다.

```sh
node --env-file=.env.test.local node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3100
```

같은 `.next`를 공유하는 개발 서버와 빌드를 동시에 실행하지 않는다.

## 검증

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

## 배포 준비와 제한

현재 `Dockerfile`과 Compose의 app 서비스는 개발 서버용이다. DB/MinIO 및 버킷 초기화는 검증했지만 전체 app/nginx 컨테이너 실행은 Docker 디스크 부족으로 검증하지 못했다. 운영 배포 전에 프로덕션 이미지, DB migration, 백업 및 복구 절차를 준비해야 한다. 다른 프로젝트 이미지나 볼륨은 정리하지 않았다.

운영에서는 `NEXT_PUBLIC_SERVER_URL`에 실제 HTTPS 도메인을 설정하고 강한 비밀값 및 제한된 스토리지 계정을 사용한다. 비밀번호 재설정 이메일을 보내려면 SMTP 어댑터가 필요하다. 현재 이메일 서비스는 연결하지 않았다. 실 도메인, TLS 인증서, 발주사 저장소 이관은 아직 수행하지 않았다.

PostgreSQL의 `postgres-data`, MinIO의 `minio-data` 볼륨에 데이터가 남는다. `docker compose down -v`는 데이터를 삭제하므로 운영 중 사용하지 않는다. DB와 오브젝트를 함께 백업해야 한다.
