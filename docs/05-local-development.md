# 로컬 개발 환경

2026-10-02 확인한 Plane 프로젝트 `WK158859`에는 이슈가 없고 요구사항 페이지 3개가 있습니다. 저장소 WBS의 TASK-101·102를 기준으로 기본 앱과 로컬 통합 환경을 구현했습니다.

## 구현 범위

- Next.js 15.4.11, React 19, TypeScript, Tailwind CSS 4, ESLint, Prettier.
- Payload CMS 3.90.2 관리자(`/admin`)와 REST API(`/api`), 한국어 관리자 UI.
- 관리자 인증과 로그인 실패 잠금, 익명 사용자의 관리자 데이터 조회·생성 차단.
- 미디어 업로드, 필수 대체 텍스트, WebP 썸네일, MinIO 저장 및 Payload 파일 API를 통한 공개 이미지 서빙.
- PostgreSQL 16, MinIO, 버킷 자동 초기화, 개발용 앱 Dockerfile, Nginx 프록시, 영속성 볼륨.
- shadcn 컴포넌트 생성용 `components.json`과 `cn` 유틸리티. 화면 컴포넌트는 디자인 제공 이후 구현.

홈은 개발 시작 화면입니다. 제공 시안의 30페이지, 사전·퀴즈·갤러리 UI 및 나머지 CMS 컬렉션은 후속 WBS 작업입니다. 비밀번호 재설정 이메일 발송용 SMTP, 운영용 마이그레이션·이미지·HTTPS 설정도 후속 작업입니다. 현재 Compose와 Dockerfile은 로컬 개발용입니다.

## 설치 및 환경변수

Node.js 22 이상과 Docker가 필요합니다. pnpm이 없다면 아래와 같이 실행할 수 있습니다.

```sh
npx --yes pnpm@10.30.3 install --frozen-lockfile
```

새 환경에서는 `.env.example`을 `.env`로 복사하고 비밀값을 교체합니다. 기존 `.env`가 있다면 덮어쓰지 말고 필요한 값을 병합하세요. 다른 앱의 DB를 사용하지 않도록 `DATABASE_URL`을 확인합니다. `PAYLOAD_SECRET`은 최소 32자의 무작위 값으로 설정합니다.

| 변수                                                | 용도                                                                   |
| --------------------------------------------------- | ---------------------------------------------------------------------- |
| `PAYLOAD_SECRET`                                    | CMS 토큰 암호화                                                        |
| `NEXT_PUBLIC_SERVER_URL`                            | 앱의 공개 URL                                                          |
| `DATABASE_URL`                                      | 호스트에서 실행하는 앱의 DB 접속 URL                                   |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Compose DB 설정                                                        |
| `POSTGRES_PORT`                                     | 호스트 DB 포트, 기본 5440                                              |
| `S3_ENDPOINT`                                       | 호스트 앱은 `http://127.0.0.1:9000`, 컨테이너 앱은 `http://minio:9000` |
| `S3_BUCKET`, `S3_REGION`                            | 미디어 버킷과 S3 리전                                                  |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`          | 로컬 MinIO 인증정보                                                    |
| `APP_PORT`, `PROXY_PORT`                            | 앱·프록시의 호스트 포트, 기본 3100·9080                                |

MinIO 버킷은 비공개이며 파일은 CMS의 공개 `media` 읽기 권한을 통해 `/api/media/file/...`에서 제공됩니다. 클라이언트가 Docker 내부 주소에 접근할 필요가 없습니다. 작은 이미지에는 업스케일하지 않아 썸네일이 생성되지 않을 수 있습니다.

## 실행

DB와 스토리지를 Docker로 실행하고 앱을 호스트에서 실행합니다.

```sh
docker compose up -d db minio minio-init
npx --yes pnpm@10.30.3 dev
```

- 홈: <http://127.0.0.1:3100>
- 관리자: <http://127.0.0.1:3100/admin>
- MinIO 콘솔: <http://127.0.0.1:9001>

처음 `/admin`을 열면 최초 관리자 계정을 생성합니다. 최초 계정 생성 후 익명 사용자는 추가 계정을 만들 수 없습니다. 일반 사용자 회원가입 UI는 제공하지 않습니다.

앱까지 Docker로 실행할 때는 호스트의 앱 프로세스를 먼저 종료합니다.

```sh
docker compose up --build -d
```

Nginx 주소는 <http://127.0.0.1:9080>이며 컨테이너의 CMS 공개 URL도 이 주소로 설정됩니다. `docker compose down`은 영속성 볼륨을 유지합니다.

## 기존 .env를 보존하는 별도 검증 환경

이번 로컬 확인에는 Git에서 제외되는 `.env.test.local`을 사용했습니다. 다른 개발 환경에서도 `.env.example`을 별도의 `.env.test.local`로 복사해 사용할 수 있습니다. 모든 명령에 같은 파일을 지정해야 DB·스토리지 설정이 일치합니다.

```sh
docker compose --env-file .env.test.local up -d db minio minio-init
node --env-file=.env.test.local node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3100
```

## 검사

```sh
npx --yes pnpm@10.30.3 typecheck
npx --yes pnpm@10.30.3 lint
npx --yes pnpm@10.30.3 build
npx --yes pnpm@10.30.3 generate:types
npx --yes pnpm@10.30.3 generate:importmap
```

`generate:types`와 `generate:importmap`은 설정에 맞는 환경변수가 필요하며 결과 파일은 소스 관리 대상입니다. 앱을 실행한 상태에서 별도 터미널로 다음 통합 검사를 실행합니다. 실제 DB와 스토리지에 임시 관리자·이미지를 만들고 검사 후 삭제하므로 개발 DB에서만 실행하세요.

```sh
npx --yes pnpm@10.30.3 test:smoke
# .env.test.local을 사용하는 경우
NODE_ENV=production node --env-file=.env.test.local node_modules/payload/bin.js run scripts/smoke.ts
```

통합 검사는 홈·관리자 응답, 로그인/로그아웃, 익명 관리자 조회·계정 생성·파일 업로드 차단, MinIO 원본 및 WebP 썸네일 서빙을 확인합니다. 다른 포트의 앱을 검사하려면 `SMOKE_BASE_URL`을 설정합니다. 개발 환경은 스키마 자동 반영을 사용하며, 운영 모드에서는 자동 반영이 비활성화됩니다. 운영 배포 전 마이그레이션 작성·적용이 필요합니다.

## 검증 현황과 제약

타입 검사, ESLint, Next.js 프로덕션 빌드, Compose 설정 검증을 통과했습니다. 통합 검사에서 홈·관리자 HTTP 응답, 로그인/로그아웃, 익명 관리자 조회·계정 생성·미디어 업로드 차단, MinIO 원본 및 WebP 썸네일 서빙을 확인했습니다. 최초 관리자 생성·추가 최초 등록 차단과 버킷 초기화도 별도로 확인했습니다. Docker 앱 이미지 빌드는 의존성 설치와 이미지 생성 이후 추출 단계에서 Docker 디스크의 `no space left on device`로 실패했습니다. 이번 작업에서 생성한 실패 이미지와 해당 빌드 캐시만 정리해 DB가 정상 복구됐으며, 이후 통합 검사도 통과했습니다. 전체 Compose 앱·프록시 구동은 디스크 공간 확보 후 추가 확인이 필요합니다.

Payload의 호환 범위를 확인해 Next.js 15.4 계열을 사용했습니다. 참고: [공식 설치 문서](https://payloadcms.com/docs/getting-started/installation), [공식 S3 어댑터 문서](https://payloadcms.com/docs/upload/storage-adapters). MinIO는 이번 개발 환경에서 사용 가능한 Quay 릴리스 이미지로 고정했습니다.
