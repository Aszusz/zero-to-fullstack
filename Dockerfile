FROM oven/bun:1.5.0-alpine AS dependencies
WORKDIR /app

COPY package.json bun.lock ./
COPY apps/server/package.json ./apps/server/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/db/package.json ./packages/db/package.json
RUN bun install --frozen-lockfile

FROM dependencies AS source
COPY . .

FROM source AS web-build
ARG VITE_SERVER_URL
ENV VITE_SERVER_URL=${VITE_SERVER_URL}
RUN test -n "$VITE_SERVER_URL" || (echo "VITE_SERVER_URL is required" >&2 && exit 1)
RUN bun run build

FROM oven/bun:1.5.0-alpine AS api
WORKDIR /app
RUN addgroup -S app && adduser -S -G app app
COPY --from=source --chown=app:app /app /app
ENV NODE_ENV=production
USER app
EXPOSE 3000
CMD ["bun", "run", "--filter", "@zero-to-fullstack/server", "start"]

FROM nginxinc/nginx-unprivileged:stable-alpine AS web
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
