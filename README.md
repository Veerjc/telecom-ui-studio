# Telecom UI Studio — Network Topology Viewer

[![CI](https://github.com/Veerjc/telecom-ui-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/Veerjc/telecom-ui-studio/actions/workflows/ci.yml)
![Angular](https://img.shields.io/badge/Angular-22-dd0031?logo=angular)
![Nx](https://img.shields.io/badge/Nx-24-143055?logo=nx)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?logo=typescript)
![Vitest](https://img.shields.io/badge/Vitest-4-6e9f18?logo=vitest)
![Playwright](https://img.shields.io/badge/Playwright-E2E-2ead33?logo=playwright)

A modular **Angular 22 + Nx Monorepo** application for inspecting telecom network topologies, built with strict architectural module boundaries, immutable domain contracts, normalized RxJS state management, Server-Side Rendering (SSR), and automated unit + E2E testing.

---

## Architecture Overview

Dependencies flow strictly in one direction and are enforced at lint time via `@nx/enforce-module-boundaries`:

```mermaid
flowchart TD
  APP["apps/topology-viewer (SSR Host)"] --> SHELL["libs/shell (scope:shell)"]
  SHELL --> FEAT["libs/feature-topology (scope:topology)"]
  FEAT --> CORE["libs/core (scope:core)"]
  FEAT --> UI["libs/ui (scope:ui)"]
  CORE --> SHARED["shared-types (scope:shared)"]
  UI --> SHARED
```

### Workspace Libraries

| Project | Scope Tag | Responsibility |
| --- | --- | --- |
| [`shared-types`](./shared-types) | `scope:shared` | Strictly `readonly` domain models (`LinkState`, `Port`, `TopologyNode`, `TopologyEdge`) |
| [`libs/core`](./libs/core) | `scope:core` | Normalized state store (`TopologyStateService`), pure reducer (`topologyReducer`), discriminated union actions, and telemetry adapter |
| [`libs/ui`](./libs/ui) | `scope:ui` | Reusable, presentational UI components (`FilterBarComponent`, `InspectorPanelComponent`, `TooltipComponent`) + CSS design tokens |
| [`libs/feature-topology`](./libs/feature-topology) | `scope:topology` | Feature orchestration (`TopologyViewerComponent`) and debounced bidirectional URL query-parameter sync |
| [`libs/shell`](./libs/shell) | `scope:shell` | Application shell layout and lazy-loaded route composition |
| [`apps/topology-viewer`](./apps/topology-viewer) | `scope:app` | Angular 22 SSR application host (Express + `AngularNodeAppEngine`) |
| [`apps/topology-viewer-e2e`](./apps/topology-viewer-e2e) | — | Playwright E2E test suite running against the built SSR server |

For a deeper dive into state flow, SSR guards, and design decisions, see [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Key Engineering Highlights

- **Strict Module Boundaries:** `@nx/enforce-module-boundaries` prevents UI components (`libs/ui`) from importing business logic (`libs/core`) and blocks circular dependencies.
- **Immutable Domain Contracts:** Discriminated unions (`LinkState`: `'active' | 'degraded' | 'offline'`) and `readonly` models make invalid states unrepresentable.
- **Normalized Reactive Store:** `TopologyStateService` stores entities as `nodesById` / `edgesById` dictionaries for `O(1)` updates, exposing memoized selectors via `distinctUntilChanged()` and `shareReplay({ bufferSize: 1, refCount: true })`.
- **SSR Determinism & URL Sync:** Browser-only APIs (`history.replaceState` / router query sync) are guarded with `isPlatformBrowser`, and bidirectional URL sync uses debouncing + strict equality guards to prevent feedback loops.
- **Automated Quality Gates:** Strict TypeScript, ESLint (`no-explicit-any`, `explicit-function-return-type`, `simple-import-sort`), Vitest unit tests, and Playwright E2E tests run on every push and PR via [GitHub Actions](./.github/workflows/ci.yml).

---

## Quick Start

### Prerequisites
- Node.js 22+ / 24+
- npm

### Install Dependencies
```sh
npm ci
```

### Run Development Server
```sh
npx nx serve topology-viewer
```
Open `http://localhost:4200`.

### Run Checks
```sh
# Lint & enforce Nx module boundaries across all 7 projects
npx nx run-many -t lint

# Run unit tests across all libraries and app
npx nx run-many -t test

# Production SSR build
npx nx build topology-viewer

# Run Playwright E2E tests
npx nx e2e topology-viewer-e2e
```

---

## License

[MIT](./LICENSE)
