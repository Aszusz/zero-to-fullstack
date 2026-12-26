# Zero to Fullstack

A reusable template for building full-stack applications. It is not a todo-management app. It gives you a working foundation and an example of how the pieces of a full-stack app fit together.

The included todo feature is only a demo. Use it to learn the framework setup and application flow, then replace or delete the todo UI, API, contracts, and database schema as you build your product.

## Stack

- **Web:** React, TanStack Router, TanStack Query, Vite Plus, and Tailwind CSS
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

6. Set up the database schema:

   ```sh
   bun run push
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

## Useful commands

- `bun run check`: type-check and lint the workspace
- `bun run build`: build the web app
- `bun run db:generate`: generate Drizzle migrations
- `bun run db:studio`: open Drizzle Studio
- `bun run db:seed`: create the two demo accounts and seed three todos for each in the dev database
- `bun run test:e2e`: generate and run the Playwright-BDD browser scenarios

`bun run push` is a short alias for `bun run db:push`; it creates the configured dev database if needed and pushes the current Drizzle schema. `bun run db:push:test` does the same for this worktree's test database. The seeded demo users are `alice@example.test` and `bob@example.test`, both with password `password123`.

## Browser scenarios

The scenarios cover account access, task management, and dark mode. They use this worktree's test database, not its dev database. Start PostgreSQL, install Chromium once with `bunx playwright install chromium`, then run `bun run test:e2e`; it pushes the schema to the test database and starts app services on separate test ports. It does not reuse an already-running dev server, so E2E tests can run alongside development.

## Multiple worktrees

Keep worktrees inside `.worktrees/` so they stay organized and ignored by Git:

```sh
mkdir -p .worktrees
git worktree add .worktrees/feature-a -b feature-a
cd .worktrees/feature-a
bun install
bun run env:setup
docker compose up -d
bun run db:push
```

Each worktree gets its own `.env`, dev/test databases, and separate dev/test API/web ports. The worktrees share one PostgreSQL container and volume for this checkout; `bun run test:e2e` always targets that worktree's test database. Avoid `docker compose down -v` while any worktree is using the shared database, because it deletes every worktree's data.
