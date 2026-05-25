# jass-tracker

A coiffeur jass score tracker built with SvelteKit, deployed to Cloudflare Workers.

## Prerequisites

Tooling is pinned via [mise](https://mise.jdx.dev/):

```bash
mise trust
mise install
```

This installs the pinned versions of `bun` and `node` declared in `mise.toml`.

Secrets (Cloudflare account id and D1 API token, used by `drizzle-kit studio`) are
read from `~/.config/jass-tracker/.env` — loaded automatically by mise. Create it
with:

```bash
mkdir -p ~/.config/jass-tracker
cat > ~/.config/jass-tracker/.env <<'EOF'
CLOUDFLARE_ACCOUNT_ID=<your-account-id>
CLOUDFLARE_D1_TOKEN=<token-with-D1-Edit>
EOF
chmod 600 ~/.config/jass-tracker/.env
```

Create the D1 token at https://dash.cloudflare.com/profile/api-tokens with
permission **Account → D1 → Edit**.

## Daily commands

Common workflows are defined as mise tasks. List them with `mise tasks`.

```bash
bun install              # install JS deps (run once)

mise run dev             # SvelteKit dev server (no D1 binding)
mise run preview         # Wrangler dev — full Workers runtime + local D1
mise run build           # production build
mise run deploy          # build + deploy to Cloudflare
mise run tail            # stream logs from the live worker

mise run check           # type-check
mise run lint            # prettier + eslint
mise run format          # prettier --write

mise run db:generate         # new migration from schema.ts changes
mise run db:migrate:local    # apply pending migrations to local D1
mise run db:migrate:remote   # apply to production D1
mise run db:seed:local       # run seed.sql locally
mise run db:seed:remote      # run seed.sql in production
mise run db:studio           # Drizzle Studio against remote D1
```

When changing the schema, the rule is: `db:generate` → review the SQL → `db:migrate:remote` → `deploy`. Schema before code.
