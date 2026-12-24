# Next.js Boilerplate (App Router)

Next 16 + React 19.2 + TypeScript starter. See [`STRUCTURE.md`](STRUCTURE.md) for the folder map and [`CLAUDE.md`](CLAUDE.md) for conventions.

**Blueprint:** [`BOILERPLATE-NEXTJS.md`](https://github.com/patrickfeitosa/boilerplate-docs/blob/main/BOILERPLATE-NEXTJS.md) in [boilerplate-docs](https://github.com/patrickfeitosa/boilerplate-docs) explains this structure and the reasons for it, without project specifics.

## Stack

Next.js App Router, TanStack Query, Zod, axios, react-hook-form, react-i18next, Tailwind CSS 4, shadcn/ui (Radix), Vitest + Testing Library + MSW, Playwright, Storybook 10, Biome, Husky + lint-staged, commitlint + commitizen.

## Getting started

```bash
yarn install
yarn dev            # http://localhost:3000
```

Set `BACKEND_URL` to proxy `/api/*` to a backend. It replaces the `/api` prefix, so include the backend's own.

### With the NestJS boilerplate (accounts)

Sign-up (confirmed by an emailed link), login in two steps (password, then a 6-digit emailed code), forgot / reset password, logout and an account page work against `nestjs-boilerplate-hexagonal`'s identity API:

```bash
# in nestjs-boilerplate-hexagonal: npm run keys:dev && docker compose up -d postgres rabbitmq mailpit && npm run db:migrate && npm run dev
BACKEND_URL=http://localhost:3001/api yarn dev   # http://localhost:3000/register
```

The emails land in Mailpit at http://localhost:8025. Sessions are httpOnly cookies the API sets; `src/proxy.ts` refreshes an expired one on navigation and the axios client refreshes and replays a call that comes back 401.

## Scripts

| Script                                       | What it does                                         |
| -------------------------------------------- | ---------------------------------------------------- |
| `yarn dev` / `build` / `start`               | Next dev server, production build, production server |
| `yarn test` / `test:watch` / `test:coverage` | Vitest                                               |
| `yarn e2e` / `e2e:ui`                        | Playwright (network mocked with the MSW fixtures)    |
| `yarn lint` / `lint:fix`                     | Biome check                                          |
| `yarn typecheck`                             | `tsc --noEmit`                                       |
| `yarn storybook` / `build-storybook`         | Storybook on port 6006                               |
| `yarn commit`                                | Guided conventional commit (commitizen)              |

## Structure

```
src/
├── app/          # Routing only: layout, page, providers, error, not-found; (account)/ auth pages
├── proxy.ts      # Session refresh on navigation, protected pages
├── api/          # client/, <resource>/, schemas/<resource>/ (Zod)
├── components/   # <Name>/{Name.tsx, Name.types.ts, Name.spec.tsx, Name.stories.tsx, index.ts}; ui/ and domain/
├── hooks/        # Query/mutation wrappers
├── i18n/         # i18next init + locales/<lang>/*.json
├── lib/          # Pure helpers (@Libs)
├── styles/       # global/index.css (Tailwind + @theme tokens)
├── test/         # setup, render helper, msw/ handlers
└── types/
```

Data flows one way: `api` → `hooks` → components/pages. Import through aliases (`@Api`, `@Schemas`, `@Ui`, `@Domain`, `@Components`, `@Hooks`, `@Libs`, `@I18n`, `@Styles`, `@Test`, `@Types`, `@/`); `../` imports are a lint error.
