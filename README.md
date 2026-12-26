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

4. Create and validate your local `.env` file. This generates a secure auth secret on first run; `.env` is ignored by Git.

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

The web app is available at `http://localhost:5173`, and the server runs at `http://localhost:3000`.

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
- `bun run db:seed`: seed the demo data (set `SEED_USER_EMAIL` in `.env` first)
- `bun run test:e2e`: generate and run the Playwright-BDD browser scenarios

`bun run push` is a short alias for `bun run db:push`; it creates the configured database if needed and pushes the current Drizzle schema.

## Browser scenarios

The scenarios cover account access, task management, and dark mode. They use the app and database, so configure `.env`, start PostgreSQL, and push the schema first. Install Chromium once with `bunx playwright install chromium`, then run `bun run test:e2e`. The command starts the app services for the run.
