# Architecture & Design Decisions

This document captures the core architectural decisions behind **Telecom UI Studio**.

---

## 1. Unidirectional Nx Module Boundaries

Every library has explicit `project.json` tags enforced by `@nx/enforce-module-boundaries` in `eslint.config.mjs`:

- `scope:shared` (`shared-types`) → can depend only on `scope:shared`
- `scope:core` (`libs/core`) → can depend on `scope:shared`, `scope:core`
- `scope:ui` (`libs/ui`) → can depend only on `scope:shared`
- `scope:topology` (`libs/feature-topology`) → can depend on `scope:shared`, `scope:core` (and presentational `ui` components)

**Why:** Keeping `libs/ui` isolated from `libs/core` ensures components like `InspectorPanelComponent`, `FilterBarComponent`, and `TooltipComponent` remain pure, reusable, and testable without store coupling.

---

## 2. Immutable Domain Contracts (`shared-types`)

All domain models in `shared-types/src/lib/topology-domain.types.ts` use `readonly` properties and discriminated unions:

- `LinkState` is a tagged union (`'active' | 'degraded' | 'offline'`) so state-specific fields (`lastVerified`, `reason` + `latencyMs`, `since`) are enforced by the TypeScript compiler.
- `TopologyNode<TMetadata>` and `TopologyEdge` prevent accidental in-place mutations across components and reducers.

---

## 3. Normalized Reactive State (`libs/core`)

`TopologyStateService` manages graph state with an RxJS `BehaviorSubject` + pure `topologyReducer`:

```mermaid
flowchart LR
  UI["Component / Telemetry Adapter"] -->|"dispatch(action)"| SVC["TopologyStateService"]
  SVC -->|"topologyReducer(current, action)"| CHK{"current !== next ?"}
  CHK -->|"No"| SKIP["Skip emission"]
  CHK -->|"Yes"| EMIT["stateSubject.next(next)"]
  EMIT --> SEL["Selectors (distinctUntilChanged + shareReplay)"]
  SEL --> UI
```

- **Normalized Maps (`nodesById`, `edgesById`):** Updating a single link's telemetry state clones only that entry and its dictionary (`O(1)`), leaving `nodesById` and `filters` with identical object references.
- **Exhaustive Reducers:** `topologyReducer` uses `assertNever(action)` so unhandled actions fail at compile time.
- **Local vs. Global State:** Ephemeral pointer/hover coordinates stay local inside `TooltipComponent` (`signal`) rather than flooding the global store.

---

## 4. SSR Determinism & Guarded URL Sync

- **SSR Safety:** `apps/topology-viewer` runs with `@angular/ssr` (`outputMode: "server"`). Browser-only operations (such as URL synchronization) are guarded with `isPlatformBrowser(this.platformId)`.
- **Loop-Free URL Sync:** `TopologyViewerComponent` syncs `nodeId`, `filters`, and `viewport` with query parameters using debounced `replaceUrl` navigation and strict equality checks (`topology-url-sync.util.ts`) to prevent recursive store ↔ router update loops.
- **SSRF Protection:** `apps/topology-viewer/project.json` explicitly configures `security.allowedHosts` for SSR host validation.

---

## 5. Verification & CI Gates

Every push and pull request runs `.github/workflows/ci.yml`:

1. **`lint`:** ESLint + `@nx/enforce-module-boundaries` + `simple-import-sort` + strict TypeScript rules across all 7 projects.
2. **`test`:** Vitest unit tests for pure reducers, RxJS store selectors, UI components, URL-sync utilities, and app/shell components.
3. **`build`:** Production Angular SSR + browser bundle build.
4. **`e2e`:** Playwright tests running against the built SSR Express server (`PORT=4200 node dist/apps/topology-viewer/server/server.mjs`).

