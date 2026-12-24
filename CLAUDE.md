# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

A Next.js 16 (App Router) + React 19.2 + TypeScript starter. It's a boilerplate: the code is a small, working end-to-end example (`Main` component, `health` resource with schema → api → hook, i18n, tests, stories) plus accounts against the NestJS boilerplate's identity API, meant to be copied and extended. The folder map is [`STRUCTURE.md`](STRUCTURE.md).

Blueprint (the structure and why, project-agnostic): [`BOILERPLATE-NEXTJS.md`](https://github.com/patrickfeitosa/boilerplate-docs/blob/main/BOILERPLATE-NEXTJS.md) in [boilerplate-docs](https://github.com/patrickfeitosa/boilerplate-docs). If this repo and the guide disagree, this repo wins; fix the guide.

## Commands

| Task                          | Command                                                     |
| ----------------------------- | ----------------------------------------------------------- |
| Dev server                    | `yarn dev` (http://localhost:3000)                          |
| Production build / serve      | `yarn build` / `yarn start`                                 |
| Lint + format check (CI gate) | `yarn lint`                                                 |
| Lint/format with auto-fix     | `yarn lint:fix`                                             |
| Type-check only               | `yarn typecheck`                                            |
| All unit/component tests      | `yarn test`                                                 |
| Single test file              | `yarn vitest run src/path/to/File.spec.tsx`                 |
| Tests in watch mode           | `yarn test:watch`                                           |
| Coverage                      | `yarn test:coverage`                                        |
| E2E tests (Playwright)        | `yarn e2e` (first time: `yarn playwright install chromium`) |
| Storybook                     | `yarn storybook` (port 6006) / `yarn build-storybook`       |
| Guided conventional commit    | `yarn commit`                                               |

Node 24 (LTS) is the target (`.nvmrc`; run `nvm use`), `engines` allows ≥ 22.12. The repo uses **yarn** (`yarn.lock`, `.npmrc` has `package-lock=false`); don't create a `package-lock.json`.

## Architecture

`src/app` is routing only. Everything else is layered, and data flows one way: `api` → `hooks` → components/pages. Components never call axios directly. Full tree, layer table and alias list: [`STRUCTURE.md`](STRUCTURE.md).

- **Server vs Client Components:** Server Components by default. Add `'use client'` only to the leaf that needs state, effects, event handlers, TanStack Query, `react-hook-form` or `react-i18next` hooks. Providers live in `app/providers.tsx` (client) and are mounted in `app/layout.tsx`.
- **Validation and errors:** every API response goes through a Zod schema in `api/schemas/<resource>/` (`client.get/post(path, …, schema)` uses `safeParse`). Api functions take the `ApiClient` and return `Promise<Result<T, ApiError>>`; they never throw. `ApiError` is plain data (`kind`, `code`, `status`, `details`). Hooks are the one place that throws (`mutationFn: (x) => verb(client, x).then(unwrapOrThrow)`), because TanStack Query needs a rejection to set `error`. Validate URL search params with a Zod schema too.
- **No work at import:** `app/providers.tsx` creates the browser's API client (`createApiClient`), i18n instance (`createI18n`) and QueryClient once; Server Components build their own client per request (`@Api/server`).
- **Server state:** TanStack Query only, through hooks in `hooks/`. Defaults live in `lib/query-client.ts`.
- **i18n:** every user-facing string goes through `react-i18next` (`en` and `pt` locales). Shared text is in the `common` namespace; a component/route uses its own namespace. Props that become display text take already-translated strings.
- **Styling:** Tailwind CSS 4 utilities; design tokens in `src/styles/global/index.css` under `@theme`. Use `classnames` for conditional classes. No CSS-in-JS.

## Accounts and session

- Pairs with `nestjs-boilerplate-hexagonal` (its identity context, ADR-0010–0012 there): run it on :3001 and set `BACKEND_URL=http://localhost:3001/api`. Emails (verification links, login codes) land in its Mailpit (http://localhost:8025).
- Tokens are httpOnly cookies set by the API; nothing here reads or stores them. `src/proxy.ts` (`decideNavigation` in `@Libs/session`) refreshes an expired session on navigation (redirect through `GET /api/auth/refresh`) and sends visitors of protected pages to `/login?next=`. A new protected page goes into `PROTECTED` there.
- The browser's API client refreshes and replays once on a 401 (a `createBrowserSessionRefresher()` built once in `app/providers.tsx`: single-flight, Web Lock across tabs). Only a refresh the API refuses ends the session; no answer or a 5xx keeps it.
- `useAuth()` → `user` and `can(permission)`, read from the Query cache (`meQueryKey`). The layout dehydrates the server's answer (`getServerUser()`; `null` without `BACKEND_URL`) and `<HydrationBoundary>` puts it in the cache, so newer server renders win; login/logout write it with `setQueryData`, an expired session sets it to `null`. Nothing copies props into state. Hide what the user may not do; the API still decides.
- Forms submit with `match(await settle(mutation.mutateAsync(values)), { ok, err })`, never `try/catch`; `getAuthErrorKey(error)` turns the `ApiError` into an i18n key.
- Routes (route group `app/(account)/`): `/register` → `/register/check-email` → `/verify-email?token=`; `/login` → `/login/code`; `/forgot-password` → `/reset-password?token=`; `/account`. Forms are client components in `components/domain/` over hooks; the code field is shadcn's `InputOTP`. i18n namespaces `auth`, `account`.
- UI primitives are shadcn/ui in `components/ui/<Name>/` (folder-per-module; `cn()` from `@Libs/utils` inside them, `classnames` elsewhere).
- Tests: `renderWithProviders(ui, { user: makeUser() })` renders as a logged-in user. The auth fixtures in `src/test/msw/handlers.ts` (`currentUserFixture`, `loginChallengeFixture`, `LOGIN_CODE_FIXTURE`) feed both MSW and `e2e/support/mock-api.ts` (`mockAuthApi`). Server Components can't be mocked from Playwright, so e2e follows the browser's flows, not the logged-in pages.

## Functional style & immutability

Enforced by Biome as **errors** (`biome.json` rules and the GritQL plugins in `biome-plugins/`, on `src/` outside tests, stories and `src/test/`).

- **`const` only:** no `let`, no reassigned parameter, no `delete`. Derive a new value instead.
- **Never change data in place:** spreads, `toSorted`/`toSpliced`/`with`, `map`/`filter`/`flatMap`/`reduce`, `Object.fromEntries`. No `push`/`splice`/`sort`/`reverse`/`pop`/`shift`/`unshift` (`router.push` is fine), no `.set`/`.add` on long-lived Maps and Sets.
- **Everything `readonly`:** props (`Readonly<{…}>`), `readonly T[]`, `ReadonlySet`, `as const` constants, Zod `.readonly()` on response schemas.
- **Errors are values:** api functions take the `ApiClient` and return `Result<T, ApiError>` (`@Libs/result`: `map`, `flatMap`, `match`, `fromSafeParse`, `tryCatch`, …); `ApiError` is plain data. Only hooks throw (`.then(unwrapOrThrow)`), for TanStack Query; forms use `match(await settle(mutation.mutateAsync(…)), { ok, err })`, never `try/catch`.
- **No work at import:** `app/providers.tsx` creates the API client, the i18n instance and the QueryClient once; tests build their own.
- **State outside React** lives in a `createCell` (`@Libs/cell`), the one sanctioned mutable variable (its `let` carries the only `biome-ignore`). Server state lives in the Query cache, written with `setQueryData`, never mutated.
- **Tests** render through the provider helpers (fresh client, i18n and QueryClient per test) and keep no module-level mutable state.

## Conventions

- **Folder-per-module + naming + props + forms + i18n + imports:** read `.claude/skills/frontend-conventions.md` before adding anything under `src/`.
- **Imports:** PascalCase aliases defined once in `tsconfig.json`. `../` imports are a lint error (`noRestrictedImports`); `./` only for a module's own siblings. Biome enforces import order, sorted object keys and JSX props. A new alias also has to be added to the Biome import groups.
- **No `export *`:** `index.ts` files use explicit named exports (`performance.noReExportAll` is `error`).
- **Formatter/linter:** Biome. 2-space indent, 100 line width, single quotes, semicolons. Config in `biome.json`.
- **Testing:** read `.claude/skills/testing.md` before writing tests. Unit/component tests are `*.spec.ts(x)` co-located with the module (Vitest + Testing Library + MSW); e2e specs are in `e2e/`. Both layers share the fixtures in `src/test/msw/handlers.ts`.
- **Playwright cannot launch inside a Claude Code sandbox session** — `yarn playwright test --list` works (proves specs resolve and typecheck), but an actual run fails at the `webServer` step (can't bind a local port). Never claim e2e tests pass without having run them in a real terminal or CI.
- **Commits:** conventional commits (`commitlint`); use `yarn commit`. Husky runs lint-staged (Biome + related tests) on commit. If hooks don't fire after a fresh clone, run `yarn install` (the `prepare` script runs `husky`).

## Environment

- `BACKEND_URL` — optional. When set, `next.config.js` proxies `/api/*` to `${BACKEND_URL}/*` (it replaces the `/api` prefix, so include the backend's own: `http://localhost:3001/api` for the NestJS boilerplate), and `getServerUser()` calls it for the session. When unset, `/api` calls hit Next itself (and 404 unless you add route handlers) and everybody is a visitor.

## CI

`.github/workflows/ci.yml` runs on every pull request: `yarn lint`, `yarn typecheck`, `yarn test`, `yarn build`, then `yarn e2e` with Chromium. Run the same four locally before pushing (`yarn lint && yarn typecheck && yarn test && yarn build`).

## Skills (`.claude/skills/`)

| Skill                  | Load when                                                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `frontend-conventions` | creating or restructuring a component, hook, api or schema module; choosing a folder; reviewing convention compliance |
| `testing`              | writing or changing a test, a story, or an MSW handler; deciding unit vs e2e                                          |
