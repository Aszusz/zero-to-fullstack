#!/usr/bin/env bash
set -euo pipefail

: "${API_IMAGE:?Set API_IMAGE}"
: "${WEB_IMAGE:?Set WEB_IMAGE}"
: "${IMAGE_TAG:?Set IMAGE_TAG}"

trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT
compose=(docker compose --env-file .env -f compose.prod.yml)

"${compose[@]}" pull
"${compose[@]}" run --rm --interactive=false --no-tty api bun run db:migrate </dev/null
"${compose[@]}" up -d --wait --remove-orphans
"${compose[@]}" ps
