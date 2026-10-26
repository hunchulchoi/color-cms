# Production image for the Portainer stack (docker-compose.yml).
# The local compose.yaml overrides CMD with `pnpm dev`; on the host, run
# `pnpm dev` directly per docs/05-local-development.md.
FROM node:22.23.4-bookworm-slim AS deps
WORKDIR /app
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM node:22.23.4-bookworm-slim AS build
WORKDIR /app
# ISR 페이지가 빌드 타임 prerender에서 실제 DB를 읽는다. compose가
# build.network: host와 실제 값을 args로 넘긴다 (미지정 시 더미 값 — 빌드 실패).
ARG DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build
ARG PAYLOAD_SECRET=build-only-placeholder
ARG NEXT_PUBLIC_SERVER_URL=https://color-cms.devfor.link
ENV NEXT_TELEMETRY_DISABLED=1 \
    PAYLOAD_SECRET=$PAYLOAD_SECRET \
    NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL \
    S3_ENDPOINT=http://127.0.0.1:9000 \
    S3_BUCKET=build \
    S3_ACCESS_KEY_ID=build \
    S3_SECRET_ACCESS_KEY=build
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# host 네트워크 빌드라 컨테이너 DNS가 없으므로 서비스명을 퍼블리시된
# 호스트 주소로 치환한 뒤 빌드한다.
RUN export DATABASE_URL="$(printf '%s' "$DATABASE_URL" | sed 's#@postgres:#@127.0.0.1:#; s#@minio:#@127.0.0.1:#')" && pnpm build

FROM node:22.23.4-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/package.json /app/next.config.mjs /app/tsconfig.json /app/pnpm-workspace.yaml ./
COPY --from=build --chown=node:node /app/src ./src
COPY --from=build --chown=node:node /app/scripts ./scripts
USER node
EXPOSE 3100
CMD ["sh", "-c", "exec ./node_modules/.bin/next start --hostname 0.0.0.0 --port 3100"]
