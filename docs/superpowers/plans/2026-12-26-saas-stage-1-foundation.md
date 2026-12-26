# SaaS Redesign Stage 1: Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the AI key exposure, then ship the new design system and app shell with every existing screen still working.

**Architecture:** Security rules are pure functions in `packages/config`, applied in `packages/db` and the settings routes. Design tokens and shared components live in `packages/ui`; navigation is one data module in `apps/web` used by the sidebar, mobile menu and search.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, shadcn/ui on Base UI, next-themes, cmdk, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-26-saas-redesign-design.md`

## Global Constraints
- Read the relevant guide in `apps/web/node_modules/next/dist/docs/` before writing Next.js code.
- Invoke `superpowers:ui-skills`, `superpowers:hallmark`, `superpowers:ui-ux-pro-max` and `superpowers:shadcn` before Tasks 3 to 6.
- Single-user mode (no `BETTER_AUTH_SECRET`) keeps working.
- Red means mistake, green means correct, yellow means new word.
- No secrets in code, committed config or logs.
- No screen or feature is removed; existing primitive props keep working.
- Every task ends green: `pnpm typecheck && pnpm test`, then commit.

## Review Focus
1. A base URL a non-admin saved before this fix: ignored (Task 1).
2. Test URL equal to the configured one except a trailing slash: treated as the same (Task 1).
3. Missing or junk sidebar preference in storage: sidebar shows expanded (Task 5).
4. Similar paths (`/review` and `/reviews-x`, `/dictionary/quiz`): the right item or none is active (Task 5).
5. Search with empty text, `(`, `*` or Urdu: no crash, sensible results (Task 6).

---

### Task 1: Stop the server key reaching user-chosen URLs

**Files:**
- Create: `packages/config/src/ai-policy.ts`, `packages/config/src/ai-policy.test.ts`
- Modify: `packages/config/src/index.ts` (re-export), `packages/db/src/ai-env.ts`, `apps/web/src/app/api/settings/ai/route.ts`, `apps/web/src/app/api/settings/ai/test/route.ts`, `apps/web/src/app/(app)/settings/page.tsx`, `apps/web/src/app/(app)/settings/ai-settings.tsx`

**Interfaces:**
- Produces: `mayUseCustomBaseUrl(accountsOn: boolean, role: string): boolean`
- Produces: `testCredentials(input: { requestKey?: string; requestBaseUrl: string | null | undefined; ownKey: string | null; serverKey: string | undefined; configuredBaseUrl: string | undefined }): { apiKey: string | undefined; baseUrl: string | null }` (OpenAI only)

- [ ] **Step 1: Write the failing test**

```ts
const base = { ownKey: null, serverKey: "server", configuredBaseUrl: "https://llm.example/v1" };

it("lets only admins use a custom base URL when accounts are on", () => {
  expect(mayUseCustomBaseUrl(true, "user")).toBe(false);
  expect(mayUseCustomBaseUrl(true, "admin")).toBe(true);
  expect(mayUseCustomBaseUrl(false, "user")).toBe(true);
});
it("never sends the server key to another URL", () => {
  expect(testCredentials({ ...base, requestBaseUrl: "https://evil.example" }).apiKey).toBeUndefined();
  expect(testCredentials({ ...base, ownKey: "own", requestBaseUrl: "https://evil.example" }).apiKey).toBeUndefined();
});
it("uses a typed key with a typed URL", () => {
  expect(testCredentials({ ...base, requestKey: "typed", requestBaseUrl: "https://x.example" }).apiKey).toBe("typed");
});
it("keeps the server key for the configured URL, ignoring a trailing slash", () => {
  expect(testCredentials({ ...base, requestBaseUrl: "https://llm.example/v1/" }).apiKey).toBe("server");
  expect(testCredentials({ ...base, requestBaseUrl: undefined }).apiKey).toBe("server");
});
it("treats an empty URL as the official endpoint", () => {
  expect(testCredentials({ ...base, requestBaseUrl: null })).toEqual({ apiKey: "server", baseUrl: null });
});
```

- [ ] **Step 2:** Run `pnpm --filter @repo/config test`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement both functions.** `ownKey` wins over `serverKey`. A saved key is only sent to the configured or official URL.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5: Apply the rules.**
  - `getEffectiveEnv`: when the user may not use a custom base URL, drop `openaiBaseUrl` from the overrides before `applyOverrides`. Accounts are on when `process.env.BETTER_AUTH_SECRET` is set.
  - `PUT /api/settings/ai`: a non-empty `openaiBaseUrl` from a disallowed user returns 403, code `forbidden`.
  - Test route: a disallowed user's request `baseUrl` is replaced with `undefined`; credentials come from `testCredentials`.
  - Settings page: add prop `customBaseUrl: boolean`; when false, hide the Base URL field, omit it from the save payload and pass `defaults.openaiBaseUrl: null`.
- [ ] **Step 6: Reproduce and verify.** With accounts on, a local listener as the attacker URL and `OPENAI_API_KEY=sk-test-canary`, call the test route and `PUT` as a second (non-admin) user. Expected: the listener receives no `Authorization: Bearer sk-test-canary`; `PUT` returns 403. Run once against the parent commit to confirm the leak existed.
- [ ] **Step 7: Commit** `fix: keep server AI keys off user-chosen URLs`

### Task 2: Project rules, browser tests and CI

**Files:**
- Create: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `apps/web/playwright.config.ts`, `apps/web/e2e/smoke.spec.ts`, `.github/workflows/ci.yml`
- Modify: `apps/web/package.json` (scripts `e2e`, `test`), `turbo.json`, `.gitignore`

**Interfaces:**
- Produces: `pnpm --filter web e2e` (production build, single-user mode, local Postgres) and `pnpm --filter web test` (Vitest).

- [ ] **Step 1:** Use `superpowers:setup-project-rules` to write the three rules files: commands, layout, house rules.
- [ ] **Step 2: Write the smoke test.** It seeds `placementCompleted: true`, visits `/`, `/practice`, `/tutor`, `/review`, `/dictionary`, `/progress`, `/settings`, `/billing`, `/admin`, and asserts each shows an `h1` or main landmark with no uncaught page error.
- [ ] **Step 3:** Run it. Expected: PASS on the current UI; this is the regression baseline. Save "before" screenshots to the scratchpad.
- [ ] **Step 4: Add CI:** Node 22, `pnpm install --frozen-lockfile`, Postgres 17 service, migrate deploy, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- [ ] **Step 5: Commit** `chore: add project rules, browser smoke test and CI`

### Task 3: Design tokens and theme

**Files:**
- Modify: `packages/ui/src/styles.css`, `apps/web/src/app/layout.tsx`, `apps/web/src/app/manifest.ts`, `docs/design/screens.md` (section 0)
- Create: `apps/web/src/components/theme-provider.tsx`, `apps/web/src/components/theme-toggle.tsx`, `apps/web/e2e/theme.spec.ts`

**Interfaces:**
- Produces: `<ThemeToggle />` offering "Light", "Dark", "System"; `.dark` class on `<html>`. Existing token names stay; new ones: `--surface`, `--sidebar`, `--shadow-card`.

- [ ] **Step 1: Write the failing test:** choose "Dark" in Settings, reload, expect `html` to have class `dark`; choose "System" with `colorScheme: "light"` emulated, expect no `dark` class.
- [ ] **Step 2:** Run `pnpm --filter web e2e theme`. Expected: FAIL, no toggle.
- [ ] **Step 3:** Replace the `prefers-color-scheme` block with `.dark` tokens, wrap the app in next-themes (`attribute="class"`, `defaultTheme="system"`), add the toggle to Settings, and set the new palette, type and spacing with the design skills. Check text contrast of at least 4.5:1 in both themes.
- [ ] **Step 4:** Run the test. Expected: PASS.
- [ ] **Step 5: Commit** `feat(ui): new design tokens and theme switch`

### Task 4: Shared components and states

**Files:**
- Modify: `packages/ui/src/primitives.tsx`, `packages/ui/src/index.ts`
- Create: `packages/ui/src/page.tsx`, `apps/web/src/app/(app)/loading.tsx`, `apps/web/src/app/(app)/error.tsx`

**Interfaces:**
- Produces, exported from `@repo/ui`:
  - `PageHeader(props: { title: string; description?: ReactNode; icon?: ReactNode; actions?: ReactNode })`
  - `StatCard(props: { label: string; value: ReactNode; icon?: ReactNode; hint?: ReactNode })`
  - `Section(props: { title: string; action?: ReactNode; children: ReactNode })`
  - `Field(props: { label: string; hint?: ReactNode; error?: string; children: ReactNode })`
  - `ErrorState(props: { title: string; body?: string; action?: ReactNode })`

- [ ] **Step 1:** Add the components and restyle the primitives, keeping names and props.
- [ ] **Step 2:** `loading.tsx` uses `Skeleton`; `error.tsx` shows `ErrorState` titled "Something went wrong" with a "Try again" button, without error details.
- [ ] **Step 3:** Run `pnpm typecheck && pnpm --filter web e2e`. Expected: PASS with no caller changes.
- [ ] **Step 4: Commit** `feat(ui): shared page components and states`

### Task 5: Navigation and app shell

**Files:**
- Create: `apps/web/src/lib/nav.ts`, `apps/web/src/lib/nav.test.ts`, `apps/web/src/components/shell/sidebar.tsx`, `apps/web/src/components/shell/mobile-nav.tsx`, `apps/web/e2e/nav.spec.ts`
- Modify: `apps/web/src/components/app-shell.tsx`, `apps/web/src/app/(app)/layout.tsx`

**Interfaces:**
- Produces:
  - `NAV_GROUPS: { title: "Learn" | "Practice" | "Track"; items: NavItem[] }[]`, `NavItem = { href: string; label: string; icon: LucideIcon; keywords?: string[] }`, items as listed in the spec
  - `activeHref(pathname: string): string | null` (longest whole-segment match)
  - `sidebarCollapsed(stored: string | null): boolean`
- Consumes: `aiRequestsToday(userId)`, `dailyAiLimit(plan)`, `authEnabled()`, `isAdmin(user)`.
- `AppShell` props become `{ dueCount: number; account: { name: string | null; email: string | null; plan: string; admin: boolean; accounts: boolean; used: number; limit: number } }`

- [ ] **Step 1: Write the failing test**

```ts
it.each([
  ["/", "/"], ["/review", "/review"], ["/reviews-x", null], ["/reading/abc", "/reading"],
  ["/dictionary/quiz", "/dictionary"], ["/settings", null], ["/practice", null],
])("%s", (path, href) => expect(activeHref(path)).toBe(href));
it("lists 16 destinations once", () => {
  const hrefs = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href));
  expect(new Set(hrefs).size).toBe(16);
  expect(hrefs).toHaveLength(16);
});
it("is expanded unless stored as collapsed", () => {
  for (const v of [null, "", "junk", "false"]) expect(sidebarCollapsed(v)).toBe(false);
  expect(sidebarCollapsed("true")).toBe(true);
});
```

- [ ] **Step 2:** Run `pnpm --filter web test`. Expected: FAIL.
- [ ] **Step 3: Implement `nav.ts`.** Run again. Expected: PASS.
- [ ] **Step 4: Build the shell.** Sidebar: collapsible groups of links, due badge on Flashcards, footer with usage meter (accounts only), Settings and account menu (Billing, Admin if admin, Sign out if accounts). Mobile bar: Home, Tutor, Practice, Review, More (a `Sheet` with the full menu). Keep focus mode on `/tutor` and `/review`.
- [ ] **Step 5: Browser test:** desktop sidebar reaches "Pronunciation" and stays collapsed after reload; at 390px "More" reaches "Achievements". Run e2e. Expected: PASS.
- [ ] **Step 6: Commit** `feat: grouped sidebar and mobile menu`

### Task 6: Search

**Files:**
- Create: `apps/web/src/lib/search.ts`, `apps/web/src/lib/search.test.ts`, `apps/web/src/components/shell/command-menu.tsx`, `apps/web/src/app/api/vocab/search/route.ts`, `apps/web/e2e/search.spec.ts`
- Modify: `apps/web/src/components/app-shell.tsx`, `apps/web/src/app/(app)/dictionary/page.tsx`, `dictionary-view.tsx` (accept `?q=`)

**Interfaces:**
- Consumes: `NAV_GROUPS`, `listVocab(userId)`, the `Command` and `Dialog` components.
- Produces: `matchWords<T extends { term: string; translation: string | null }>(items: T[], query: string, limit?: number): T[]` (default 8); `GET /api/vocab/search?q=` returning `{ words: { id, term, translation }[] }` for the signed-in user only.

- [ ] **Step 1: Write the failing test**

```ts
const items = [{ term: "Apple (fruit)", translation: "سیب" }, { term: "banana", translation: null }];
it("matches term or translation, ignoring case", () => {
  expect(matchWords(items, "apple")).toHaveLength(1);
  expect(matchWords(items, "سیب")).toHaveLength(1);
});
it("treats symbols literally", () => {
  expect(matchWords(items, "(")).toHaveLength(1);
  expect(matchWords(items, "*")).toHaveLength(0);
});
it("returns nothing for blank text and honours the limit", () => {
  expect(matchWords(items, "  ")).toEqual([]);
  expect(matchWords(items, "a", 1)).toHaveLength(1);
});
```

- [ ] **Step 2:** Run `pnpm --filter web test`. Expected: FAIL.
- [ ] **Step 3: Implement `matchWords`** with case-folded `includes`. Run again. Expected: PASS.
- [ ] **Step 4: Build the menu:** ⌘K / Ctrl+K and a visible "Search" button; groups Pages, Actions ("Start a chat", "Review flashcards", "Daily review", "Settings") and Words; a word opens `/dictionary?q=<term>`.
- [ ] **Step 5: Browser test:** Ctrl+K, type "gram", Enter lands on `/grammar`. Then run `pnpm typecheck && pnpm test && pnpm --filter web build && pnpm --filter web e2e`. Expected: all pass.
- [ ] **Step 6:** Screenshot dashboard and settings, desktop and phone, light and dark. Update the rules files with anything learned.
- [ ] **Step 7: Commit** `feat: command menu search`

---

## Amendment, 2026-12-26: dashboard first

Requested by the owner during execution: go straight to the redesigned dashboard and new features.

- [ ] Logic, test first: weekly goal progress, setup checklist, 30-day activity, usage level, active nav item, word search.
- [ ] Additive migration: `weeklyGoal`, `checklistDismissedAt`, `Notification`.
- [ ] New tokens and theme switch; sidebar, top bar, mobile menu, search, notifications.
- [ ] New dashboard with loading and error states.
- [ ] Browser check in both themes, desktop and phone.

Deferred: project rules files, CI, rebuilding the other shared components.
