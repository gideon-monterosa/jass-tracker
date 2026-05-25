# Cloudflare migration — status & next steps

Working notes from the Vercel/Postgres → Cloudflare Workers/D1 migration.
This doc lives on `main` so it's findable from any worktree.

## Where the work happened

Phase 1 (the core migration) was done in a git worktree at
`.claude/worktrees/cf-migration` on branch `worktree-cf-migration`. That
worktree has since been removed; its commit (`cf8371e`) is now on `main`.
Phase 2 (GitHub Actions CI/CD) has not started yet — recommended to use a
fresh worktree for it.

## What's done

- SvelteKit adapter swapped: `@sveltejs/adapter-auto` → `@sveltejs/adapter-cloudflare`.
- Drizzle schema migrated from Postgres to SQLite/D1 (`pgTable` → `sqliteTable`,
  `pgEnum` → `text` enum, `generatedAlwaysAsIdentity` → `autoIncrement`,
  `timestamp` → `integer` with `unixepoch()` default).
- DB client reworked: no module-level client; per-request `getDb(platform)`
  using `drizzle-orm/d1`. The interactive `db.transaction` in the new-game flow
  was replaced with `db.batch` (D1 has no interactive transactions).
- Drizzle config switched to `dialect: 'sqlite'` + `driver: 'd1-http'`.
  `drizzle-prod.config.ts` deleted.
- `wrangler.jsonc` written with:
  - D1 binding `DB` (database id `4f0bad52-4597-4081-b368-a137ac5eab91`)
  - Static assets binding `ASSETS`
  - `nodejs_compat` flag
  - Custom-domain route `jass-tracker.monterosa.dev`
  - `observability.enabled: true`
- mise pins `bun = 1.3.14`, `node = 22.20.0` (with `MISE_NODE_COMPILE=0` so
  prebuilt node is used).
- Common commands defined as mise tasks (`mise tasks` to list).
  `node_modules/.bin` is on `PATH` via `_.path` in `mise.toml`.
- Secrets live at `~/.config/jass-tracker/.env` (mode 600), loaded by mise
  via `_.file` in `mise.toml`. Shared across all worktrees of this repo.
- D1 schema applied + seed inserted on remote.
- Worker deployed. Live at <https://jass-tracker.monterosa.dev>.
- `pg`, `postgres`, `@types/pg`, `dotenv`, `tsx` removed from deps.
- `src/lib/components/Coiffeur.svelte` removed (broken JSON import, unused —
  the live UI is in `src/routes/games/[id]/+page.svelte`).

## What's still to do

### 1. Remove the stale Vercel GitHub App from this repo
Visit <https://github.com/settings/installations> → **Vercel → Configure** →
remove `jass-tracker` from "Repository access" (or uninstall entirely if no
other repo uses it). The Cloudflare Workers and Pages app can stay.

### 2. Create a Cloudflare API token for CI deploys
Dashboard: <https://dash.cloudflare.com/profile/api-tokens> → Create Custom
Token with permissions:

- Account → Workers Scripts → Edit
- Account → D1 → Edit
- Account → Account Settings → Read

Set as a GitHub Actions secret:

```bash
gh secret set CLOUDFLARE_API_TOKEN --repo gideon-monterosa/jass-tracker
```

`CLOUDFLARE_ACCOUNT_ID` is already set as a repo secret.

### 3. Add the two GitHub Actions workflows
Recommended split:

- `.github/workflows/ci.yml` — runs on PRs and non-main pushes: install,
  type-check, lint, build (no deploy).
- `.github/workflows/deploy.yml` — runs on push to `main`: install, build,
  apply D1 migrations, then `wrangler deploy`. Use `concurrency: deploy-prod`
  to serialize.

Both should use `jdx/mise-action@v2` so they pick up the same bun/node
versions as local dev. Use `cloudflare/wrangler-action@v3` for the wrangler
steps.

Open as a PR for review, then merge.

### 4. (Optional, deferred) GitHub Environments + PR preview deploys
Decided to skip the protected `production` environment for now (no review
gate on deploys). Per-PR preview deploys via `wrangler versions upload` are
also deferred — easy add later.

## Quick reference

| Thing | Value |
|---|---|
| Live URL | <https://jass-tracker.monterosa.dev> |
| Worker name | `jass-tracker` |
| D1 database id | `4f0bad52-4597-4081-b368-a137ac5eab91` |
| Cloudflare account id | `6a4d0c5c9f8f19a27c71d808829e9caf` |
| Repo | <https://github.com/gideon-monterosa/jass-tracker> |
| Secrets file (gitignored, host-local) | `~/.config/jass-tracker/.env` |

## Common commands

```bash
mise tasks                  # list all tasks
mise run dev                # vite dev server (no D1)
mise run preview            # wrangler dev with local D1
mise run deploy             # build + deploy
mise run db:studio          # Drizzle Studio against remote D1
mise run db:migrate:remote  # apply pending migrations to prod D1
mise run tail               # stream live logs
```

## Migration order for future schema changes

1. Edit `src/lib/db/schema.ts`.
2. `mise run db:generate` — inspect the generated SQL.
3. `mise run db:migrate:local` → `mise run preview` to exercise it.
4. `mise run db:migrate:remote` (schema first).
5. `mise run deploy` (code that uses the new shape).
