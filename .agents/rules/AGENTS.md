---
trigger: always_on
---

# AGENTS.md

Single-package Next.js 16 App Router browser toolbox (no backend, no API routes). **Toolchain:** pnpm only (lockfile v9; CI uses pnpm 9, Node 22).

## Commands

```bash
pnpm dev # :3000
pnpm lint # tsc --noEmit && eslint .
pnpm build # eslint . && next build (CI)
pnpm build:local # next build only
pnpm test # Vitest watch
pnpm test:run [pattern] # single run with Vitest filter
pnpm test:coverage
pnpm test:coverage:file <test-filename> # basename match
pnpm analyze # bundle analyzer (--webpack)
```

- **Verification:** CI (`.github/workflows/ci.yml`) runs `pnpm build` and `pnpm test:run`. Iterate with targeted `pnpm test:run <file>`; skip full lint/build per edit. State skipped checks when done.
- **Env (`env.example`):** `NEXT_PUBLIC_BASE_URL` (canonical URLs, OpenGraph, `sitemap.xml`); `NEXT_PUBLIC_GOOGLE_ANALYTICS` and `ALLOWED_DEV_ORIGINS` optional.

## Lint & Formatting

- **Prettier/ESLint:** 120 cols, single quotes, semicolons, `es5` trailing commas, `curly: all`, `eqeqeq: always`, no unused imports, `jsx-a11y` click/static/focus rules.
- **Imports:** external, `@/**`, relative (blank line between groups; alphabetical groups and named specifiers). **No barrel exports** (`index.ts` re-exports). **Lodash:** per-method (`import set from 'lodash/set'`).
- **JSON (`src/`):** alphabetical keys; `src/messages/en-US.json` uses flat dotted keys.
- **Helpers:** `cn` from `cn`; repo helpers (`getRoutePrefix`, `exhaustiveCheck`) in `@/lib/utils`.

## Architecture

- **Routes (`src/app/<route>/page.tsx`):** async Server Component that awaits `searchParams`, runs `validateQueryParams(params, config, ROUTES.X)`, renders breadcrumb, JSON-LD, and feature component, and exports `generateMetadata()` via `createToolMetadata(ROUTES.X)`.
- **Features (`src/features/<tool>/`):** UI, logic, selectors, store, colocated `__tests__/`. `src/features/sample/` is the scaffold (replace `ROUTES.CASE_CONVERTER` and remove `@ts-expect-error`).
- **Unit converters** (length, area, volume, weight, temperature, time, speed, data-size): share `src/features/unit-converter/shared/` (`converter-engine.ts`, `base-unit-converter.tsx`, `base-unit-selector.tsx`); never duplicate math.
- **Labs:** experiments live in `src/experiments/`, gated by `usePreferencesStore` flags with toggles in `src/labs/labs-features.tsx`. Never gate `src/features/` behind Labs.
- **Keyboard navigation:** `src/keyboard-navigation/` (`useRovingFocus`, `useSpatialNavigation`, `useKeyboardNavIndicator`, `dom.ts`).
- **Framework:** `proxy.ts` (Next 16 proxy; **never rename to `middleware.ts`**) injects `x-url`, `x-origin`, `x-pathname` (read by `src/app/layout.tsx`). `next.config.ts` enables React Compiler and Turbopack dev caching.

## State & URL Contract

- **Stores:** module-level Zustand singletons; `createBaseConverterStore` assembles standard slices.
- **Persistence:** persist non-sensitive settings only via `createRoutePersistedStore(route, creator, partializeSettings)`; never persist inputs, outputs, or errors (ADR-001).
- **Reset:** `reset` clears transient values and preserves settings; Color Picker `color` resets to `DEFAULT_HSL_COLOR` (ADR-002). Feature containers call `useUnmountEffect(reset)`.
- **URL sync:** only `SEARCH_PARAM_KEYS` present in store state (`QueryableKeys`) sync via `useBatchUrlSearchParams`.
- **Swap:** converter Swap handlers require `isSwappingRef` (ADR-008); `data-format-converter.tsx` keeps `&& !value` for explicit actions.

## Adding a Module

1. `ROUTES` in `src/constants/routes.ts`
2. State type + `StoreStates` in `src/types/store/index.ts`
3. Store in `src/features/<tool>/` + `STORE_CONFIG` in `src/store/use-register-stores.ts`
4. Entry in `appModules` (`src/constants/app-modules.ts` — sidebar, Cmd+K, dashboard, sitemap)
5. `src/app/<route>/page.tsx`
6. Flat keys in `src/messages/en-US.json` prefixed with `getRoutePrefix(route)`
7. Colocated tests

`pnpm lint` enforces `StoreStates`/`STORE_CONFIG` exhaustiveness; `src/constants/__tests__/app-modules.test.ts` checks metadata/translations.

## Tests & Coverage

- **Vitest + jsdom:** tests must fail on behavior changes, never on literal/declaration edits alone. Use `testT` instead of literal UI strings.
- **Global mocks (`src/test-helpers/setup.tsx`):** `next/navigation`, `next/link`, `sonner`, `@/i18n/utils`, GA, download/upload, `AppBreadcrumb`. Mock feature components locally only.
- **Patterns:** `describeBaseConverterStore` and `describeUnitConverter` for standard suites; `usePreferencesStore.getState().setLabsFlag(...)` for Labs flags; page tests in `src/app/__tests__/`, feature tests in `src/features/<tool>/__tests__/`.
- **Coverage:** target **100%** everywhere except `src/components/ui` (keep UI primitives in the report, exempt from target). Restore 100% whenever touching a covered file.

## Comments, Git & Docs

- **Comments:** document current behavior, constraints, rationale, or required directives (`// eslint-disable-next-line`, `// @ts-expect-error`); `TODO`/`FIXME` allowed. Never narrate edits/requests; strip narration comments when editing.
- **Git:** never commit, amend, rebase, or push unless asked. Conventional Commits: `type: lowercase imperative summary` (no scope except `chore(deps)`, no period, no `(#PR)`). Body: blank line, consecutive `-` bullets (lowercase, no periods, backticked identifiers).
- **Docs:** `README.md` (user-facing), `ARCHITECTURE.md` (flow/component level + directory map, bold lead-ins, backticked identifiers), `DESIGN-DECISIONS.md` (ADRs: `PR`/`Affected Files` header, `Context`/`Decision`, rationale first). Read ADRs before changing stores, URL sync, swap, or unit math; keep one canonical entry per fact and cross-link.
