# Faroway — Project Agent Rules

Project-specific stack conventions and Definition of Done. Global engineering guardrails (git worktrees, web/mobile UX, concurrency, Supabase/webhook safety) live in `stanley-devkit/rules/AGENTS.md`.

## Monorepo Layout & Stack
- **Package manager:** Bun only (`preinstall` enforces `bun install`) + Turborepo
- **Workspaces:** `apps/web`, `apps/mobile`, `packages/*` (`@faroway/constants`, `@faroway/supabase`, `@faroway/types`), `supabase/`
- **`apps/web`:** Next.js App Router, Tailwind CSS 4, Vercel AI SDK 6 (`ai`), `@supabase/ssr` + `@supabase/supabase-js` 2.110, `@sentry/nextjs`, Vitest, Playwright
- **`apps/mobile`:** Expo ~54, Expo Router ~6.0, `@sentry/react-native`, Google/Apple Sign-In, EAS builds/updates

## Key Commands
- Full static checks: `bun run check` (`turbo type-check lint format:check && tsc -p scripts/tsconfig.json`)
- Unit & script tests: `bun run test` (or scoped: `bun run test:web`, `bun run test:mobile`, `bun run test:packages`)
- Build: `bun run build` (or `bun run build:web`)
- Secrets scan: `bun run test:secrets`
- E2E (web): `bun run test:e2e` / `bun run test:e2e:isolated`

## Repo Conventions
- Always use `bun` (never `npm` or `yarn`).
- Put shared types, constants, and Supabase helpers in `packages/*`.
- Never edit already-merged SQL files under `supabase/migrations/`; add a new timestamped migration instead.

## Definition of Done
1. Work in an isolated worktree (`agy/<type>/<slug>`) — never commit directly on `main`.
2. Run `bun run check` and affected tests (`bun run test:web` / `bun run test:mobile` / `bun run test:packages`), plus `bun run build:web` when touching web routes/config.
3. Verify `git diff --stat origin/main...HEAD` has zero stray files or `.env` leaks, push, and open a PR with `gh pr create`.
