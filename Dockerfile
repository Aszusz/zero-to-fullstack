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
RUN bun run build

FROM oven/bun:1.5.0-alpine AS api
WORKDIR /app
RUN addgroup -S app && adduser -S -G app app
COPY --from=source --chown=app:app /app /app
ENV NODE_ENV=production
USER app
EXPOSE 3000
CMD ["bun", "run", "--filter", "@zero-to-fullstack/server", "start"]

FROM oven/bun:1.5.0-alpine AS web
WORKDIR /app
RUN addgroup -S app && adduser -S -G app app
COPY --from=web-build --chown=app:app /app/apps/web/.output /app/apps/web/.output
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8080
USER app
EXPOSE 8080
CMD ["bun", "/app/apps/web/.output/server/index.mjs"]
