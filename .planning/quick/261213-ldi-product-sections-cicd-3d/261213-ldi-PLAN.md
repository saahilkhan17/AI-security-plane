---
quick_id: 261213-ldi
slug: product-sections-cicd-3d
date: 2026-12-13
branch: feat/product-cicd-3d
---

# /product: livelier problem and close sections, plus a CI/CD integration section

## Goal

1. Problem section ("Security work is scattered. Remediation is slow"): an interactive 3D scene of
   finding cards scattered across depth that scroll files into one severity-sorted queue, and
   pointer tilts. Each problem now names how the platform answers it.
2. New section "Plugs into the pipeline you already run": a scroll-scrubbed CI run drawn as a
   two-lane branch graph (your CI lane, control-plane lane forking at the push trigger and
   rejoining at your merge). Provider tabs: GitHub Actions (available), Jenkins and GitLab CI
   (planned, labelled as such). Snippet shows the real shipped workflow step.
3. Close: the hollow merge ring becomes a 3D ring that scroll closes and pointer tilts; the copy
   gains the three first-run steps.

## Honesty constraints (from backend code)

- Shipped: GitHub Actions push trigger only (`aiscp/ci/workflow.py`): no checkout, `permissions: {}`,
  POST /api/v1/ci/push, incremental scan since last scanned commit, default branch only.
- The CI step does not gate the build. Validation is scope guard + static re-scan; test
  execution is not run (`remediation/rescan.py`). Copy must say so.
- Jenkins and GitLab CI are planned, never shown as working. Run data is labelled "Example data".

## Design constraints (DESIGN.md)

- Scroll owns motion: no timers or loops beyond `.site-pulse-dot`. Pointer easing is allowed (hero precedent).
- Colour is state only. No gradients, no in-page shadows. Mono only for machine strings.
- Reduced motion or no WebGL: no canvas; static final states (CI run fully reached, CSS ring).
- three.js is lazy-imported so it stays out of the initial bundle; render on demand.

## Tasks

1. Extract WebGL/reduced-motion detection from the hero into `site/three/webgl-mode.ts`; hero imports it.
2. `site/three/scroll-scene.tsx` (mount, lazy load, resize, pointer, scroll progress, dispose) +
   `scene-kit.ts` (renderer/camera/on-demand loop) + `scatter-scene.ts` + `ring-scene.ts`.
3. `site/ci-pipeline.tsx` + unit test (tabs switch provider, planned labels, reduced-motion full run).
4. Wire into `app/product/page.tsx`.
5. Verify: typecheck, lint, vitest, production build, browser check of /product.

## Acceptance

- typecheck, lint, unit tests and build pass; no console errors on /product.
- Planned providers carry a visible "Planned" label; nothing claims build gating or sandbox test runs.
- With reduced motion the CI run renders complete and no canvas is created.
