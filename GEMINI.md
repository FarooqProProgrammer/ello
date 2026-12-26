# Ello

## Project Rules
- pnpm + Turborepo. `apps/web` is Next.js 16 (read `apps/web/AGENTS.md` first); logic lives in `packages/*`.
- Check with `pnpm typecheck`, `pnpm test`, `pnpm build`. Database: Postgres via `DATABASE_URL`; migrate with `pnpm db:migrate`.
- Never commit or log secrets. Keep single-user mode (no `BETTER_AUTH_SECRET`) working.
- Colours and fonts come from tokens in `packages/ui/src/styles.css`. Red = mistake, green = correct, yellow = new word.
- Navigation destinations live in `apps/web/src/lib/nav.ts`.
- Specs and plans are in `docs/superpowers/`.

## Learnings
- Server AI keys must never follow a user-chosen URL; see `packages/config/src/ai-policy.ts`.
- Server components cannot pass functions to client components; it only fails at request time, so load the page.
- Background jobs create `daily` sessions, so they count as practice only once finished (`countsAsPractice`).
- In Next 16.3 error pages use `retry()`, not `reset()`.
