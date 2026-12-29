#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT
mkdir -p "$tmpdir/bin"

cat > "$tmpdir/bin/docker" <<'MOCK_DOCKER'
#!/usr/bin/env bash
set -euo pipefail
printf '%s\n' "$*" >> "${CALL_LOG:?Set CALL_LOG}"
if [[ "$*" == compose\ * && "$*" == *" run "* ]]; then
  exit 17
fi
MOCK_DOCKER
chmod +x "$tmpdir/bin/docker"

set +e
PATH="$tmpdir/bin:$PATH" \
  CALL_LOG="$tmpdir/docker-calls.log" \
  API_IMAGE=example/api \
  WEB_IMAGE=example/web \
  IMAGE_TAG=test \
  bash "$repo_root/deploy/compose-rollout.sh"
status=$?
set -e

if [[ "$status" == 0 ]]; then
  echo "Expected a failed migration to fail the rollout script." >&2
  exit 1
fi
if ! grep -Fq 'compose --env-file .env -f compose.prod.yml pull' "$tmpdir/docker-calls.log"; then
  echo "Expected the release images to be pulled before migration." >&2
  exit 1
fi
if ! grep -Fq 'compose --env-file .env -f compose.prod.yml run --rm --interactive=false --no-tty api bun run db:migrate' "$tmpdir/docker-calls.log"; then
  echo "Expected the migration command to run." >&2
  exit 1
fi
if grep -Fq 'compose --env-file .env -f compose.prod.yml up ' "$tmpdir/docker-calls.log"; then
  echo "A failed migration must not replace the running app containers." >&2
  exit 1
fi
if ! grep -Fq 'logout ghcr.io' "$tmpdir/docker-calls.log"; then
  echo "Expected the GHCR credential to be cleared after failure." >&2
  exit 1
fi

printf '%s\n' "Failed migration stops before Compose rollout; existing app containers are left untouched."
