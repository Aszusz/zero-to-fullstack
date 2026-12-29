# VPS deployment (NixOS)

Docker Compose remains the app's production stack definition. The separate NixOS host repository manages the machine, Caddy, Docker, Tailscale, SSH, and firewall. No deployment dashboard or app-specific platform is required on the VPS.

## Release flow

- Pull requests run checks, builds, and browser tests only.
- A push to `main` builds and publishes the API and web images under the commit SHA, deploys that exact release to staging, and smoke-tests the public `/login` route.
- Production deploys only on a pushed version tag matching `v*` (for example `v1.2.3`). The tag must point to `main`, and the workflow verifies that the commit's staging workflow—including its public HTTP smoke test—already succeeded. Production reuses the images built for that SHA; it does not rebuild them.
- `workflow_dispatch` on `main` redeploys staging using that commit's already-published images. It cannot deploy production.

The migration runs on the VPS from the release's API image before Compose replaces the app containers. A failed PostgreSQL migration must return nonzero; the workflow stops before rollout, and the previous app remains running. CI includes an intentional-failure migration test against PostgreSQL to verify transactional rollback, plus a mocked Compose-rollout test that makes migration fail and verifies the script exits nonzero without calling `compose up`. This protects failed migrations; it is not a way to undo a migration that succeeded before a later app health failure. Keep schema changes backward-compatible with the previous app release.

## Workflow layout

- [`test.yml`](../.github/workflows/test.yml) runs for pull requests and is called by staging, so staging cannot publish/deploy unless the shared checks pass.
- [`staging.yml`](../.github/workflows/staging.yml) builds and pushes the commit-SHA images only on `main`, then calls the shared deploy workflow. A manual dispatch on `main` reuses that commit's existing images.
- [`production.yml`](../.github/workflows/production.yml) verifies that the exact commit passed the staging workflow, then promotes its existing SHA-tagged images without rebuilding.
- [`deploy.yml`](../.github/workflows/deploy.yml) contains the repeated Tailscale, SSH, Compose migration/rollout, and public smoke-test steps.

The build remains in the staging workflow because production must reuse, not rebuild, the artifact. These reusable workflows are jobs rather than nested workflow steps.

## Hostnames and routing

Create DNS A records for both hostnames, pointing at the VPS public IPv4 `103.102.135.28`:

| Environment | Public URL                                 | Caddy upstream    |
| ----------- | ------------------------------------------ | ----------------- |
| Production  | `https://fullstack.typestrict.dev`         | `127.0.0.1:18080` |
| Staging     | `https://fullstack.staging.typestrict.dev` | `127.0.0.1:18081` |

Caddy terminates HTTPS on the VPS. PostgreSQL is not published to the public network. Keep SSH tailnet-only; the GitHub-hosted runner joins Tailscale for deployment.

The host config is in `Aszusz/nixos-vps`. After pushing a host change, deploy it manually from a workstation connected to Tailscale:

```sh
ssh -i ~/.ssh/zenyx-vps -o HostKeyAlias=103.102.135.28 adrian@100.118.198.102 \
  'sudo git -C /etc/nixos/zenyx-vps pull --ff-only origin main && sudo nixos-rebuild switch --flake /etc/nixos/zenyx-vps#zenyx-vps'
```

Ensure the staging DNS record exists before switching the Caddy config, so automatic HTTPS can be issued.

## One-time VPS setup

Create both directories, then create an environment file in each. Examples are [`deploy/.env.production.example`](.env.production.example) and [`deploy/.env.staging.example`](.env.staging.example).

| Environment | Directory                             | Compose project             | Port    | Database volume                           |
| ----------- | ------------------------------------- | --------------------------- | ------- | ----------------------------------------- |
| Production  | `/srv/apps/zero-to-fullstack`         | `zero-to-fullstack`         | `18080` | `zero-to-fullstack_postgres_data`         |
| Staging     | `/srv/apps/zero-to-fullstack-staging` | `zero-to-fullstack-staging` | `18081` | `zero-to-fullstack-staging_postgres_data` |

The two projects have separate PostgreSQL containers, persistent volumes, databases, auth secrets, and environment files. Generate unique `POSTGRES_PASSWORD` and `BETTER_AUTH_SECRET` values on the VPS; never copy production secrets into staging. Keep each `.env` owned by `deploy` and mode `0600`. Neither file belongs in Git or GitHub Actions secrets.

The workflow supplies the image tag from the commit SHA. `API_IMAGE` and `WEB_IMAGE` in the environment examples identify the GHCR packages; the workflow overrides the tag during deployment.

## GitHub repository variables

Set these non-secret variables:

- `PUBLIC_APP_URL`: `https://fullstack.typestrict.dev`
- `STAGING_APP_URL`: `https://fullstack.staging.typestrict.dev`
- `VPS_TAILNET_HOST`: `100.118.198.102` (or stable Tailscale MagicDNS)
- `VPS_DEPLOY_USER`: `deploy`
- `VPS_APP_DIR`: `/srv/apps/zero-to-fullstack`
- `VPS_STAGING_APP_DIR`: `/srv/apps/zero-to-fullstack-staging`
- `TAILSCALE_OIDC_CLIENT_ID` and `TAILSCALE_OIDC_AUDIENCE`: the GitHub OIDC credential restricted to `main`
- `TAILSCALE_RELEASE_OIDC_CLIENT_ID` and `TAILSCALE_RELEASE_OIDC_AUDIENCE`: a separate GitHub OIDC credential restricted to release tags

For the release credential, use this immutable GitHub subject:

```text
repo:Aszusz@7197014/zero-to-fullstack@1515692064:ref:refs/tags/v*
```

Grant **Auth Keys → Write** and allow `tag:github-actions`. Keep the existing `main` credential restricted to its branch subject rather than broadening it to all refs. The tag pattern is `v*`; adjust both the credential subject and workflow if the release convention changes.

## GitHub repository secrets

- `VPS_SSH_PRIVATE_KEY`: dedicated Ed25519 key for `deploy`; the public key is managed in the NixOS host config.
- `VPS_SSH_KNOWN_HOSTS`: trusted SSH host-key line for the VPS.

The SSH key is used only by the deploy workflow. Membership in the Docker group is effectively root-equivalent, so keep the key and tailnet policy tightly scoped.

## Releasing to production

After a `main` commit has passed CI and is healthy on staging, tag that commit and push the tag:

```sh
git tag -a v1.2.3 <commit-sha> -m "Release v1.2.3"
git push origin v1.2.3
```

The production job verifies the successful staging workflow and deploys the images tagged with the commit SHA. Do not tag an untested commit. Rolling an app back to an older image is safe only when the database schema remains compatible; database migrations are not automatically reversed.
