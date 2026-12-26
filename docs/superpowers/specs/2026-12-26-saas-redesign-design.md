# Ello SaaS redesign: design

Date: 2026-12-26
Status: four-stage design approved in chat for individual learners; this document awaits review.
Items marked **(my call)** were not discussed and are open to change.

## Intent
Turn Ello into a subscription product that strangers can find, sign up for and pay for. (The "why"
is an inference from "make it your nearest to a SaaS app".) The whole interface is redesigned and
SaaS features are added. Individual learners only.

## Goals
- One consistent, polished design across every screen, in light and dark, on phone and desktop.
- Every feature findable from navigation or search.
- A visitor can learn what Ello is, see prices, sign up, pay, recover their account and leave.
- Everything that works today keeps working.

## Non-goals
- Schools, teachers, organisations, seats.
- New kinds of learning activity or changes to AI prompts and grading.
- Translating the interface.

## Anti-goals
- A generic admin-template look, or invented testimonials, user counts or claims on the public site.
- A restyle that hides or drops an existing feature.

## Approaches
1. Restyle colours and type only. Fastest, but navigation and missing account features remain.
2. **Rework in place (chosen).** New design system and shell, then each screen, keeping the
   packages, data and routes. Every stage ships a working app.
3. Rebuild from scratch. Freest, but risks working features for little gain.

## Constraints
- Existing stack: Next.js 16 (read `node_modules/next/dist/docs/` first, per `apps/web/AGENTS.md`),
  React 19, Tailwind 4, shadcn/ui on Base UI, Prisma, Better Auth, Stripe, Inngest.
- Single-user mode (no `BETTER_AUTH_SECRET`) keeps working; account-only features are hidden there.
- New integrations are optional: without their settings the app runs and hides the feature.
- Secrets come from environment variables only; never committed or logged, including reset tokens.
- Database changes are additive migrations.

## Fix first: platform AI key exposure
With accounts on, any signed-in user can have the server send the operator's OpenAI key to an
address they choose: `api/settings/ai/test` pairs the server key with a `baseUrl` from the request.
A saved base URL with no key of their own does the same during normal use. Found by reading the
code; not yet reproduced.

Rule (**my call**): with accounts on, only admins may set or use a custom base URL; stored values
from other users are ignored; a server key is never sent to a URL taken from a request. Covered by
tests written first.

## Stage 1: design system and app shell
- Visual direction: a crisp product UI. The correction colours stay and keep their meaning (red
  mistake, green correct, yellow new word). Type, spacing, surfaces and components are redefined
  using the ui-skills and hallmark skills. `docs/design/screens.md` is updated to match, replacing
  its "not a sterile SaaS dashboard" direction.
- Theme: light, dark and system, chosen by the user and remembered.
- Desktop sidebar, collapsible, grouped:
  - Learn: Dashboard, Daily review, Tutor, Flashcards
  - Practice: Grammar, Reading, Writing, Listening, Pronunciation, Idioms, IELTS, Dictionary
  - Track: Progress, Mistakes, Reports, Achievements
  - Footer: plan and usage, Settings, account menu (Billing, Admin, Sign out)
- Mobile: bottom bar (Home, Tutor, Practice, Review, More); "More" opens the full grouped menu.
- Search (⌘K / Ctrl+K, and a button on mobile): pages, common actions and the learner's words.
- Shared components: page header, stat card, section, empty, loading and error states, form
  fields. Built on shadcn components; hand-built inputs are replaced.
- Project rules files at the repo root (required by the project's house rules).

## Stage 2: every screen
Order: dashboard; tutor; daily and flashcards; practice hub and each activity; dictionary and quiz;
progress, mistakes, reports, achievements; settings; billing; admin; onboarding, sign-in, sign-up,
offline review. Each gets loading, empty and error states and is checked at phone and desktop
widths in both themes. Behaviour does not change.

## Stage 3: public site and accounts
- `/` is a landing page for signed-out visitors. The dashboard moves to `/dashboard`. Signed-in
  users and single-user mode are redirected there. Manifest, service worker, links and redirects
  follow.
- Landing: hero, how it works, features shown with real screenshots, pricing, FAQ, footer. Basic
  metadata, sitemap and social preview.
- Pricing (also `/pricing`): Free and Pro, monthly/yearly switch. Amounts are read from Stripe, so
  they are never hard-coded. Yearly needs `STRIPE_PRICE_PRO_YEARLY`. Without Stripe, Pro shows
  "coming soon".
- Email through Resend's HTTP API (`RESEND_API_KEY`, `EMAIL_FROM`): password reset and email
  verification. Verification is a reminder banner and does not block sign-in (**my call**).
  Without a key these are hidden; tests use a fake sender.
- Settings, account: change name and password, export my data (JSON of profile, chats, words,
  mistakes, progress and memories; no keys, tokens or password hashes), delete my account
  (typed confirmation and recent sign-in; cancels the Stripe subscription first and stops if that
  fails; the last admin cannot be deleted).
- `/privacy` and `/terms`: drafts clearly marked for legal review, with operator name and contact
  left for the owner to fill in.

## Stage 4: product features (accounts and single-user, except where noted)
- **Weekly goal:** 1 to 7 practice days, default 5 (**my call**); progress on the dashboard.
- **Setup checklist:** placement, first chat, first review, set a goal, turn on reminders.
  Ticks itself; dismissible.
- **Notification centre:** bell with unread count for new badge, weekly report ready, streak at
  risk, plan change and referral reward. Stored in a new table. Push reminders are unchanged.
- **Usage and limits (accounts):** meter in the sidebar; a gentle prompt at 80% and a clear upgrade
  path at 100%. Limits themselves do not change.
- **Referrals (accounts, needs email):** a personal invite link. When the invited person verifies
  their email and finishes placement, both get 14 days of Pro, up to 5 rewards per referrer
  (**my call**). Paying subscribers gain nothing extra, and the page says so.
- **Admin analytics:** sign-ups per day (30 days), activation (placement plus one chat), free to
  Pro conversion, and estimated monthly revenue from paid subscriptions and Stripe prices.

## Testing and done
- Test first for new logic: key-exposure rule, goals, checklist, notifications, referral rewards,
  effective plan, export, deletion, webhook handling of monthly and yearly.
- Each stage: `pnpm typecheck`, `pnpm test`, `pnpm --filter web build`, and a Playwright pass in a
  real browser with screenshots and stated test credentials.
- GitHub Actions runs typecheck, tests and build on push (added in stage 1).
- Security review of stage 3 and of the key fix.
- Stripe, Resend and AI calls cannot be checked live without the owner's keys; say so when
  reporting.

## Left to the builder
Exact palette shades, type scale, fonts, spacing, component internals, copy wording, file layout.

## Delivery
One implementation plan per stage, on branch `claude/pensive-gauss-chm54x`.
