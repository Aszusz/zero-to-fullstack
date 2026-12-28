# VPS deployment (NixOS)

The app is packaged as two OCI images: a Bun Hono API and a Bun-hosted TanStack Start app with server-side rendering. The Start server proxies `/api/auth`, `/rpc`, and readiness checks to the API, so the browser uses one public origin while the API remains private. `compose.prod.yml` keeps PostgreSQL private and publishes only the Start server on a loopback port for the host reverse proxy.

## VPS layout

Use NixOS to manage Docker Engine + the Compose plugin, Caddy, Tailscale, SSH, and firewall rules. Keep this host configuration in a separate Nix flake/repository so it can route several apps without coupling the host to any one app repo. Each app gets its own directory, Compose project name, loopback port, PostgreSQL volume, and environment file.

Create a DNS A/AAAA record for this app's subdomain pointing at the VPS. Caddy on the host terminates public HTTPS and forwards to this app's loopback port, for example:

```nix
services.caddy.virtualHosts."tasks.example.com".extraConfig = ''
  reverse_proxy 127.0.0.1:18080
'';

networking.firewall.allowedTCPPorts = [ 80 443 ];
```

Keep SSH reachable only through Tailscale; the GitHub runner joins the tailnet for deployment. Do not publish the app's PostgreSQL port. Configure scheduled, off-host database backups separately; a persistent Docker volume alone is not a backup.

## One-time app setup on the VPS

1. Create the app directory, for example `/srv/apps/zero-to-fullstack`.
2. Copy `deploy/.env.production.example` there as `.env` and set:
   - `COMPOSE_PROJECT_NAME` to a unique value for this app.
   - `APP_PORT` to a free loopback port; route the subdomain to the same port in Caddy.
   - `PUBLIC_APP_URL` to the exact HTTPS origin, with no path or trailing slash.
   - a unique `POSTGRES_PASSWORD` and `BETTER_AUTH_SECRET`; URL-safe hex values work well (`openssl rand -hex 32`).
   - `API_IMAGE` and `WEB_IMAGE` to `ghcr.io/<owner>/<repo>-api` and `ghcr.io/<owner>/<repo>-web` for this repository.
3. Restrict the env file: `chmod 600 /srv/apps/zero-to-fullstack/.env`.
4. Ensure the deploy user can write to the app directory and run Docker Compose. Membership in the Docker group is effectively root access, so use a dedicated account and allow it only through the tailnet.

The app directory and `.env` remain on the VPS; the workflow only updates `compose.prod.yml` and the image tag. The first successful deploy applies the committed Drizzle migration to the new database.

## GitHub configuration

Set these **repository variables** (not secrets):

- `PUBLIC_APP_URL`: the exact public origin, e.g. `https://tasks.example.com`.
- `VPS_TAILNET_HOST`: the VPS's Tailscale MagicDNS name (or stable tailnet address).
- `VPS_DEPLOY_USER`: the dedicated SSH account.
- `VPS_APP_DIR`: the absolute app directory, e.g. `/srv/apps/zero-to-fullstack`.

Set these **repository secrets**:

- `TAILSCALE_OAUTH_CLIENT_ID` and `TAILSCALE_OAUTH_SECRET`: an OAuth client with `auth_keys` scope and permission to create `tag:github-actions` nodes.
- `VPS_SSH_PRIVATE_KEY`: the deploy account's private SSH key.
- `VPS_SSH_KNOWN_HOSTS`: the trusted SSH host-key line for `VPS_TAILNET_HOST`; verify it out of band before saving it.

Allow `tag:github-actions` to reach the VPS over SSH in the tailnet policy. The workflow runs checks and E2E tests first, then on the default branch builds/pushes commit-tagged images to GHCR, joins Tailscale, runs the database migration, and updates the Compose project. The job token is used only for the pull and logged out afterward.
