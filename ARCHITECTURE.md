# Swiss Tools Architecture

## 📋 Overview

Swiss Tools is a **modular, privacy-first developer toolbox**, where each utility is **self-contained** within a unified system.

For **Architecture Decision Records (ADRs)**, including design rationale, constraints, trade-offs, and rejected alternatives, see [**DESIGN-DECISIONS.md**](./DESIGN-DECISIONS.md).

- **UI framework:** Built on shadcn/ui primitives with custom wrappers for consistent look and feel.
- **Consistent layout:** `PageContainer`, `FlexContainer`, `SplitView` maintain UI consistency.
- **State & Memory management:** Each module uses its own Zustand store; persistence is opt-in, and retention behavior is governed by ADR-009 and configured in `/preferences`.
- **Centralized Store Registry:** Centralized, declarative, type-safe registry for all module stores.
- **Module registry:** `app-modules.ts` defines modules and drives both the sidebar and command palette.
- **Typed configuration:** Objects like `BASES`, `DATA_FORMATS`, `CODECS`, `HASHING_ALGOS` define valid module options.
- **Enums & Constants:** `SEARCH_PARAM_KEYS`, `MIME_TYPE`, `ROUTES`, `SCHEMA_TYPE`, `APPLICATION_CATEGORY`, `DEFAULT_APP_KEYWORDS`, `GA_EVENTS` enforce consistent key, file type, route, SEO, and analytics usage; stored under `src/constants/common.ts`, `src/constants/routes.ts`, `src/constants/seo.ts`, and `src/constants/ga-events.ts`.
- **Shared action patterns:** `ConverterActions` and `PanelActions` provide standard behavior across modules.
- **Keyboard navigation:** `src/keyboard-navigation/` provides roving `tabIndex` (`useRovingFocus`) and `Alt + Arrow` spatial jumping (`useSpatialNavigation`) across the sidebar and converter panels.
- **Typography:** Core typography components (`Text`, `Heading`, `Paragraph`) ensure consistent text styling across modules.
- **Organized types:** All type definitions are structured under `src/types/` with folders for panels, actions, and module configurations.
- **Internationalization:** Built with `next-intl` for multi-language support, with translation utilities in `src/i18n/` and message files in `src/messages/`.
- **SEO & Metadata:** Comprehensive technical SEO with standardized Next.js Metadata (`createToolMetadata`), dynamic `robots.txt` and `sitemap.xml`, and structured data (JSON-LD `WebSite`, `WebApplication`, and `BreadcrumbList` schemas).
- **Proxy:** Lightweight Next.js proxy (formerly middleware) for injecting request metadata.

## 💻 Tech Stack

Swiss Tools is built with a modern web stack:

- **Framework:** Next.js 16 (App Router)
- **SEO & Metadata:** Next.js Metadata API, dynamic Sitemap/Robots, Schema.org JSON-LD
- **UI Library:** shadcn/ui primitives with custom components
- **Styling:** TailwindCSS
- **State Management:** Zustand
- **Form Handling:** react-hook-form
- **i18n:** next-intl
- **Icons:** lucide-react
- **Theme Support:** next-themes
- **Notifications:** sonner
- **Testing:** Vitest + v8 coverage

## 🧩 Core Components

### UI Layer

- Based on shadcn/ui primitives with custom wrappers for unified behavior.

### Typography

- **Text:** Flexible text component with variants (`inlineCode`, `lead`, `large`, `base`, `small`) and optional muted styling.
- **Heading:** Supports levels 1–4 with consistent styling and optional muted color.
- **Paragraph:** Standard and blockquote styles for structured text.

### Common Components

- **Button:** Wraps `BaseButton` with Google Analytics tracking (`withGATracking`), supporting conditional tracking via a `disableTracking` discriminated union.
- **TooltipWrapper:** Wraps any element with a tooltip using shadcn/ui `Tooltip`.
- **ButtonWithTooltip:** Combines `Button` with `TooltipWrapper` for enhanced user interaction.
- **BaseTextarea:** A simple wrapper over shadcn/ui's `Textarea` primitive to standardize style.
- **BaseSelect:** Reusable, type-safe select dropdown wrapping shadcn/ui `Select` with support for grouped options, validation status icons, and localized placeholders.

### App Command & Sidebar

- **AppCommand:** Global keyboard-accessible command palette (`Cmd/Ctrl + K`).
- **AppSidebar:** Collapsible sidebar displaying categorized modules.
- **CategoryList / Category / CategoryItem:** Dynamically render modules, mark selection based on pathname, and integrate icons and tooltips.
- Fully integrated with declarative `app-modules.ts` for rendering.

### App Module Configuration

- Modules are structured as an array of **module groups**, where each group contains a `label` and an array of module `items`.
- Each `module item` includes:
  - `id` — unique identifier from the `ROUTES` enum, used for routing and store management.
  - `name` — localized display name.
  - `description` — localized description.
  - `icon` — React component used for UI representation.
  - `shortcut` — optional keyboard shortcut for quick access.
- This hierarchical structure allows **dynamic generation** of the sidebar, command palette, and dashboard module list.
- A dedicated `staticModule` function provides standalone modules e.g., `dashboard`.

- example module

  ```ts
  {
    label: t('label.converters'),
    items: [
      {
        id: ROUTES.NUMBER_CONVERTER,
        name: t('numberConverter.name'),
        description: t('numberConverter.description'),
        icon: Binary,
      },
    ],
  }
  ```

- > List of all Module metadata, including names, descriptions, icons, and routing, is maintained in [`app-modules.ts`](src/constants/app-modules.ts) as the single source of truth.

### Labs

`src/labs/` is the testing ground for experimental features and workflows.

- Features are off by default and gated by persisted preferences-store flags.
- Toggle cards live in `src/labs/labs-features.tsx`; implementations and tests live under `src/experiments/`.

#### Magic Drop

Magic Drop is an experimental cross-module data transfer workflow: drag panel data or selected text onto a supported sidebar tool, and the target tool opens with that data applied.

- **Gating:** The Labs toggle persists the `labs.magicDrop` flag and controls whether the drag handle appears.
- **Transfer:** Supported sidebar items accept the drop, dispatch payload text via the store's `Ingestible` contract (`ingest(data)`), and navigate to the target. Target routes are enforced at compile time via `defineExhaustiveSet<IngestibleRoute>()`. Unsupported routes stay inert.
- **Collapsed rail:** A collapsed sidebar expands while a Magic Drop drag is over it, collapses when the drag leaves it, and returns to its previous state when the drag ends.
- **Analytics:** Successful transfers emit `MAGIC_DROP`; failed transfers are ignored.
- **Constraints:** Text-only, desktop-only, and entirely client-side. Touch drag is not supported yet.

### URL & Route State

- **`useUrlSearchParams`:** Typed access and update for single URL parameter.
- **`useBatchUrlSearchParams`:** Batch updates for multiple URL parameters.
- **`validateQueryParams`:** Validates and normalizes search parameters based on config.

### Page Components

- Located at `src/app/<module>/page.tsx`.
- Normalize and validate URL parameters.
- Set breadcrumbs and render main module component.
- Define type-safe metadata using `createToolMetadata`.

### SEO & Metadata Architecture

- **Standardized Page Metadata (`createToolMetadata`):** Factory in `src/seo/metadata.ts` generating consistent, type-safe Next.js `Metadata` across all pages (canonical URL, OpenGraph, Twitter card, localized titles and descriptions, and route-specific keywords).
- **Structured Data (`JsonLd` & `src/seo/json-ld.tsx`):** Renders Schema.org structured data via the `<JsonLd>` component. Generates `WebSite` schema for the root layout, and `WebApplication` / `BreadcrumbList` schemas tailored for open-source developer tools.
- **Dynamic Crawl Directives (`robots.ts` & `sitemap.ts`):** Next.js App Router dynamic routes generating `robots.txt` and `sitemap.xml` driven by the central `ROUTES` enum and `NEXT_PUBLIC_BASE_URL` with native `metadataBase` resolution.
- **Central SEO Constants (`src/constants/seo.ts`):** Defines `SCHEMA_TYPE`, `APPLICATION_CATEGORY`, `DEFAULT_APP_KEYWORDS`, `DEFAULT_TOOL_FEATURES`, `BROWSER_REQUIREMENTS`, and `OPERATING_SYSTEM_ALL`.

### Feature Components

- Rendered via `SplitView` with panels, selectors, and shared actions.

### Converter Panels & Selectors

- Panels: editable (input) or read-only (output).
- Bind selectors to URL parameters.
- Selectors: typed configurations, generics for valid option types, dynamic extra UI (e.g., custom input).

### Common Action Components

- **ConverterActions:** convert, swap, reset, auto mode.
- **PanelActions:** magic drop (Labs, opt out per panel with `supportsMagicDrop={false}`), copy, upload, clear, download, sample data.

### Keyboard Navigation

- **Sidebar focus handoff:** `AppSidebar` focuses `SidebarHeader` when transitioning from a `ROUTES_WITHOUT_SIDEBAR` route (e.g., `/`) to a sidebar route so `Tab` starts in the sidebar rather than remaining stranded in `<main>`.
- **Roving `tabIndex` (`useRovingFocus`):** Collapses composite button groups into a single `Tab` stop and moves focus via arrow keys (`Home`/`End` supported):
  - `AppSidebar` (`vertical`): `↑` / `↓` across visible category triggers and module buttons; `←` / `→` to collapse/expand categories or move between a module button and its favorite star button.
  - `PanelActions` (`horizontal`) & `ConverterActions` (`vertical`): arrow keys move across enabled toolbar controls.
- **Spatial jumping (`useSpatialNavigation`):** Uses `Alt + Arrow` so text editing and `<Select>` arrow navigation remain untouched:
  - `ConverterPanel` (`vertical`): `Alt + ↑` / `Alt + ↓` jumps between the selector/actions header and the textarea.
  - `SplitView` (`horizontal`): `Alt + ←` / `Alt + →` jumps across left, center, and right regions.

### State & Memory Management

- Each module maintains its own **Zustand store** for isolated state.
- Under `STRICT` retention, **_transient data_** (e.g., input/output values) is cleared on **_unmount_** using `useUnmountEffect` to prevent memory issues. `SESSION` mode suppresses these resets across client-side navigation and retains state until a page reload, tab close, or switch back to `STRICT` (ADR-009).
- Modules can opt-in to **_persist selected state_** across routes using the `createRoutePersistedStore` factory.
- App-level user preferences live in `usePreferencesStore` (`src/store/preferences-store.ts`), which persists the data retention mode and the `labs` configuration under `preferencesState`.

### Centralized Store Registry

- Centralized, **declarative**, **type-safe** store registry for all module stores.
- Declarative mapping defined in `STORE_CONFIG` and registered into the registry on app load via `useRegisterStores` (`src/store/use-register-stores.ts`).
- Manage module state and specify which state keys are used as **query/search parameters** during navigation.
- Register module store to central registry with `registerRouteStore(route, store, params)`.
- Retrieve stores dynamically via `getRouteStore(route)`.
- `params`: Optional array of `SEARCH_PARAM_KEYS` present in the store state that should be synced to the URL for navigation.
- Only keys whose names match the values in `SEARCH_PARAM_KEYS` and exist in the store state are allowed.

## 🧩 Key Hooks & Utilities

### Hooks

- **`useUrlSearchParams`**: Type-safe access and update of a single URL parameter.
- **`useBatchUrlSearchParams`**: Update multiple URL parameters simultaneously.
- **`useRegisterStores`**: Registers individual stores in memory on app load.
- **`useModuleNavigation`**: Navigates to a module route, dynamically syncing store values to URL query parameters.
- **`useFavorites`**: Manages user-favorited tools persisted in `localStorage`.
- **`useDebouncedEffect`**: Runs a callback on dependency change with debouncing, e.g., for auto convert.
- **`useUnmountEffect`**: Executes a callback on unmount, e.g., to reset ephemeral data; it runs only under `STRICT` retention (ADR-009).
- **`useFileUpload`**: Handle file selection, MIME validation, reading content, and user feedback.
- **`useDownloadFile`**: Trigger client-side file downloads with dynamic filenames based on the current route and provided params.
- **`useViewScrollSync`**: Synchronizes bidirectional scrolling across dual-pane views (e.g., raw textarea vs highlighted preview overlay) using active-source locking to prevent scroll feedback loops.
- **`useT` / `getT`**: Translation hooks and async getter with rich text support and appName injected.

### Analytics Tracking

- **`useTrackPageView`**: Automatically tracks pageviews on route or query parameter change, sending events to Google Analytics with the current path and parameters.
- **`useTrackEvent`**: Returns a function to track custom Google Analytics events, automatically including the current page path and query parameters.

### Validation & Utilities

- **`validateQueryParams`**: Validate and normalize query parameters using enums and mappings.
- **`bulkProcessor`**: A wrapper function to standardize bulk processing, splitting, and error aggregation.
- **`StringUtils`**: Utility class for string normalization, parsing, and transformations, including sanitization.
- **`downloadFile`**: Core utility to trigger client-side file download (used by `useDownloadFile` in components).
- **`createToolMetadata`**: Declarative helper generating full Next.js `Metadata` objects for tool pages.
- **`generateWebsiteJsonLd` / `generateToolJsonLd` / `generateBreadcrumbJsonLd`**: Schema.org JSON-LD generators for WebSite, WebApplication, and BreadcrumbList entities.
- **`getRoutePrefix` / `getPageTitle`**: Utilities deriving translation key prefixes and page titles from route pathnames.

### State & Store Management

- **`createPersistedStore`**: Utility to create a Zustand store with persistence in `localStorage`; accepts an optional `merge` for nested persisted settings that must retain their defaults.
- **`createRoutePersistedStore`**: Wrapper around `createPersistedStore` that uses `ROUTES` as the key.
- **`usePreferencesStore`**: Persisted app-level store for the data retention mode and Labs config (`preferencesState`).
- **`registerRouteStore`**: Register a module store with optional params to sync with query/search parameters.
- **`getRouteStore`**: Retrieve a registered store dynamically by route.
- **`resetAllRegisteredStores`**: Resets transient state across every registered route store, e.g., when switching back to `STRICT` retention.

### Proxy

- **`Proxy (previously middleware)`**: Enriches requests with URL metadata for consistent, route-aware behavior in server components.

## 🗂 Project Structure

```t
src/
├─ app/                 # Next.js app router pages, layouts, robots.ts, sitemap.ts
├─ assets/              # Static assets and icons
├─ components/          # Core UI, typography, common components
│  ├─ app-converter/    # Converter-specific components
│  ├─ app-layout/       # Layout components (sidebar, command palette, etc.)
│  ├─ common/           # Shared UI components
│  ├─ content-layout/   # Page and container-level layout helpers
│  ├─ providers/        # App-level providers for global effects (command palette, stores, GA, cookie consent, view transitions)
│  ├─ theme/            # Theme management and toggles
│  ├─ typography/       # Headings, paragraphs, text primitives
│  └─ ui/               # shadcn/ui primitive components
├─ constants/           # Module configuration, routes, SEO, and enums
├─ dashboard/           # Dashboard layout and module listing
├─ experiments/         # Opt-in Labs features (e.g. Magic Drop)
├─ features/            # Self-contained modules (see "Modules")
├─ hooks/               # Reusable hooks (URL params, debouncing, favourites, file upload, etc.)
├─ i18n/                # Internationalization utilities (getT/useT, with next-intl rich text)
├─ keyboard-navigation/ # Roving focus, Alt+Arrow spatial navigation, and DOM focus helpers
├─ labs/                # Labs page and experiment toggles
├─ landing/             # Landing page components (hero, why-this-toolkit, etc.)
├─ lib/                 # Utility functions and helpers
├─ messages/            # Translation files (en-US currently)
├─ preferences/         # Preferences page and data-retention controls
├─ privacy/             # Privacy page
├─ seo/                 # SEO subsystem (metadata factory, JSON-LD component & schema generators)
├─ store/               # App-level stores and route-persisted store factory
├─ test-helpers/        # Shared test utilities, parameterized test runners, and i18n mock
└─ types/               # Centralized type definitions
```

## 🗂 Module Structure

Swiss Tools is built around a growing collection of `independent`, `self-contained` modules, each following consistent `architecture`, `state pattern`, and `UI design`.

Each module follows a standard folder layout under `src/features/<module>`:

```t
src/features/<module>/
  ├─ __tests__/             # Unit tests for store, utils, and domain logic
  ├─ <module>.tsx           # Main feature component
  ├─ <module>-selector.tsx  # Module-specific selectors
  ├─ utils.ts               # Module-specific utilities
  ├─ <module>-store.ts      # Zustand store for module state
  └─ *.tsx                  # Additional module-specific components
```

- **`__tests__/:`** Comprehensive unit tests for feature utilities and Zustand stores.
- **`<module>.tsx`:** Main feature component rendering panels, actions, and selectors.
- **`<module>-selector.tsx`:** Handles dynamic selection tied to URL parameters.
- **`utils.ts`:** Pure functions, validators, converters.
- **`<module>-store.ts`:** Module-specific state management, with optional persistence for module settings.
- **`*.tsx`:** Extra components unique to the module.

- The `sample` folder in `src/features/` provides a scaffold for quickly cloning and setting up new modules.

## 🧠 Type Safety & Configuration

- Configuration objects exported with `as const` for strict type inference.
- Panels use discriminated unions for compile-time correctness.
- Selectors leverage generics for valid option types.
- Query parameters validated via enums (`SEARCH_PARAM_KEYS`, `MIME_TYPE`, `ROUTES`).
- Strong typing applies to hooks, stores, components, and utilities, ensuring consistency.
- Type safety emphasized across app command, sidebar, actions, common components, typography, feature modules, and enums/constants.

## 🧪 Testing Architecture

### Test Runner & Configuration

- **Vitest:** Primary testing framework configured with `jsdom` environment for full DOM, Web Storage (`localStorage`), and React component/hook compatibility.
- **Test Isolation:** Configured with `pool: 'vmThreads'`, `isolate: true`, and `fsModuleCache: true` for robust test isolation and performance.
- **V8 Coverage:** Code coverage instrumentation using `@vitest/coverage-v8`.
- **Coverage target:** 100% for all code outside `src/components/ui`. UI primitives stay in the report (they are not added to `coverage.exclude`) but are exempt from the target; no thresholds are configured, so this is a convention rather than a CI gate.

### Global Setup & Mocks (`src/test-helpers/setup.tsx`)

Configured via `setupFiles: ['./src/test-helpers/setup.tsx']` in `vitest.config.mts`, this setup file establishes test lifecycles, polyfills missing browser APIs, and centralizes shared mocks to eliminate repetitive boilerplate across test suites.

- Registers global `afterEach(cleanup)` from `@testing-library/react` and clears clipboard mock call history between tests.
- Clears `localStorage` and resets app-level stores before each test via `resetAppStore` (`src/test-helpers/app-store.ts`) and `resetPreferencesStore` (`src/test-helpers/preferences-store.ts`), so suites seed the real stores instead of mocking them.
- Polyfills browser layout and device APIs unsupported by JSDOM (`window.matchMedia`, `HTMLElement.prototype.scrollIntoView`, `global.ResizeObserver`, and `navigator.clipboard`).
- Centralizes shared mocks to eliminate repetitive test boilerplate:
  - `next/navigation`: Stubs `useRouter`, `usePathname`, `useSearchParams`, `redirect`, and `notFound`.
  - `next/link`: Replaces Next.js router link with standard `<a>` element.
  - `sonner`: Stubs `toast` notifications (`success`, `error`, `info`, `warning`, `message`) and `Toaster`.
  - `@/i18n/utils`: Injects dictionary-backed translations (`testT`, `testRichT`) across all component, hook, and page tests.
  - `@/hooks/use-ga-events`: Stubs Google Analytics tracking hooks (`useTrackEvent`, `useTrackPageView`).
  - `@/hooks/use-download-file`: Stubs file download triggers across converter panels.
  - `@/hooks/use-file-upload`: Stubs file input ref and file dialog handlers.
  - `@/components/app-layout/app-breadcrumb`: Stubs async Server Component in client page tests to avoid suspended component tree errors.

### Test Helpers (`src/test-helpers`)

- **`i18n.tsx`:**
  - `testT` / `createTestT`: Dictionary-backed translation helper validating keys against `en-US.json` with dynamic placeholder interpolation (e.g. `{appName}`).
  - `testRichT` / `createTestRichT`: Parses HTML tags in translation strings into React elements.
  - `normalizeWhitespace`: Normalizes multi-line and irregular DOM text for reliable matching.
  - `extractI18nText`: Strips HTML markup to extract plain text translation strings.
  - `getI18nLink` / `getI18nLinkText` / `getI18nLinkHref`: Extracts anchor text and href attributes from translated markup.
  - `matchI18nPlainText`: Custom Testing Library matcher that identifies the innermost DOM element containing translated text, cleanly handling rich markup (`<b>`, `<em>`, `<ul>`, `<br>`).
- **`base-converter-store.ts`:** Parameterized test runner (`describeBaseConverterStore`) for standard converter stores.
- **`app-store.ts`:** Mirrors `src/store/app-store.ts`, snapshotting its defaults at module load and exposing `resetAppStore` for the global `beforeEach`. Mock external boundaries only; seed real stores with `setState` and assert with `getState`.
- **`preferences-store.ts`:** Mirrors `src/store/preferences-store.ts` and exposes `resetPreferencesStore` for the global `beforeEach`.
- **`unit-converter.ts`:** Parameterized test runner (`describeUnitConverter`) for affine and ratio unit converter utilities.
- **`click-through-disabled-buttons.tsx`:** Global mock that renders the real `Button` component with `disabled` stripped when `clickThroughDisabledButtons.active = true`. This lets tests exercise handler guards that are otherwise unreachable because React suppresses click events on disabled buttons.

### Targeted File Coverage Script

- **`scripts/file-coverage.mjs`:** Custom script that locates matching source and test files across the repository and runs isolated coverage reporting.
- Executed via `pnpm test:coverage:file <test-filename>`.
