# Zero to Fullstack

A reusable template for building full-stack applications. It is not a todo-management app. It gives you a working foundation and an example of how the pieces of a full-stack app fit together.

The included todo feature is only a demo. Use it to learn the framework setup and application flow, then replace or delete the todo UI, API, contracts, and database schema as you build your product.

## Stack

- **Web:** React, TanStack Start (SSR), TanStack Query, Vite Plus, and Tailwind CSS
- **Server:** Bun, Hono, oRPC, and Better Auth
- **Data:** PostgreSQL and Drizzle ORM
- **Workspace:** Bun workspaces with shared contracts and database packages

## Get started

You’ll need [Bun](https://bun.sh/) and Docker Compose.

1. On GitHub, click **Use this template** to create your own repository.
2. Clone your new repository and enter it:

   ```sh
   git clone <your-repository-url>
   cd <your-repository-name>
   ```

3. Install dependencies:

   ```sh
   bun install
   ```

4. Create and validate your local `.env` file. This generates a secure auth secret and assigns this worktree its own dev/test database names and app ports. `.env` is ignored by Git.

   ```sh
   bun run env:setup
   ```

5. Start PostgreSQL:

   ```sh
   docker compose up -d
   ```

6. Apply the database migrations:

   ```sh
   bun run db:migrate
   ```

7. Start the app:

   ```sh
   bun run dev
   ```

The primary worktree defaults to `http://localhost:5173` for the web app and `http://localhost:3000` for the server. `env:setup` prints the assigned ports; linked worktrees receive separate dev and test ports.

## Project layout

```text
apps/
  web/          React frontend
  server/       Hono API and authentication
packages/
  contracts/    Shared API contracts and types
  db/           Drizzle schema and database scripts
```

## Replacing the demo todo feature

When replacing the demo domain, these files can be deleted:

- `apps/web/src/components/todos/`
- `apps/web/src/hooks/useTodos.ts`
- `apps/web/src/routes/_protected/todos.tsx`
- `apps/server/src/features/todos/`
- `packages/contracts/src/todo.ts`
- `packages/db/src/schema/todos.ts`
- `tests/features/todos.feature`
- `tests/steps/todos.steps.ts`

## Useful commands

- `bun run check`: type-check and lint the workspace
- `bun run build`: build the web app
- `bun run db:generate`: generate a Drizzle migration from schema changes
- `bun run db:migrate`: create the configured dev database if needed and apply pending migrations
- `bun run db:studio`: open Drizzle Studio
- `bun run db:seed`: create the two demo accounts and seed three todos for each in the dev database
- `bun run test:e2e`: generate and run the Playwright-BDD browser scenarios

After changing the Drizzle schema, run `bun run db:generate`, review the generated migration, then run `bun run db:migrate`. The seeded demo users are `alice@example.test` and `bob@example.test`, both with password `password123`.

## Deployment

`Dockerfile` builds separate API and TanStack Start web-server images. The Start app renders routes on the server and proxies browser API requests to the unchanged Hono service. `compose.prod.yml` runs both with a private PostgreSQL container and binds the web listener to loopback for a host reverse proxy. GitHub Actions deploys pushes to `main` to staging and deploys `v*` release tags to production, using the same commit-tagged images. Docker Compose remains the app's production stack definition; the workflow handles CI and release ordering. See [`deploy/README.md`](deploy/README.md) for the staging/production flow, NixOS/Caddy setup, and required GitHub variables and secrets.

## Browser scenarios

The scenarios cover account access, task management, and dark mode. They use this worktree's test database, not its dev database. Start PostgreSQL, install Chromium once with `bunx playwright install chromium`, then run `bun run test:e2e`; it prepares the test database and starts app services on separate test ports. It does not reuse an already-running dev server, so E2E tests can run alongside development.

## Multiple worktrees

Keep worktrees inside `.worktrees/` so they stay organized and ignored by Git:

```sh
mkdir -p .worktrees
git worktree add .worktrees/feature-a -b feature-a
cd .worktrees/feature-a
bun install
bun run env:setup
docker compose up -d
bun run db:migrate
```

Each worktree gets its own `.env`, dev/test databases, and separate dev/test API/web ports. The worktrees share one PostgreSQL container and volume for this checkout; `bun run test:e2e` always targets that worktree's test database. Avoid `docker compose down -v` while any worktree is using the shared database, because it deletes every worktree's data.
