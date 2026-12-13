---
quick_id: 261213-ldi
status: complete
commits: [7382ba2]
---

# 261213-ldi Summary: /product CI/CD run, 3D problem scatter, closing merge ring

## Done
- `CiPipeline`: new section placed before the close. One push is shown as a two-lane branch graph
  (customer CI lane and control-plane lane, forking at the trigger and rejoining at "you merge").
  Scroll scrubs reached rows. Provider tabs: GitHub Actions is Available, showing an excerpt of the
  real `aiscp/ci/workflow.py` template; Jenkins and GitLab CI are Planned, with "sketch" snippets.
- Problem section: a sticky heading plus a `ScrollScene` "scatter" (ten finding cards with severity
  dots, filed by scroll into a severity-ordered queue on an ink rail, tilted by the mouse). Each
  problem gains an answer line.
- Close: the `Parallax` hairline ring became a 3D merge ring that scroll draws shut; its head turns
  green only once closed. Added a "See how it works" link and three first-run steps.
- Shared: `three/webgl-mode.ts` (extracted from the hero), `scene-kit.ts`, `scroll-scene.tsx`.
- DESIGN.md records both scenes, the CI run and their reduced-motion behaviour.

## Honesty checks
- The copy never says the trigger gates the build ("your build is not gated").
- The validation row reads "scope guard passed · static re-scan passed · tests not run", matching
  `remediation/rescan.py`.
- The run is captioned "Example data". Planned providers carry visible Planned labels.

## Verification
- tsc clean; eslint clean; vitest 248/248 (3 new `ci-pipeline.test.tsx`); `next build` ok.
- Playwright `e2e/site.spec.ts`: 5 passed, 1 skipped. The existing reduced-motion test (no WebGL
  scene) still passes with the new scenes.
- Headless Chromium (SwiftShader) at 1440x900: screenshots of the scatter (scattered and filed),
  the CI run (mid and complete) and the ring (half and closed); no console errors.

## Not checked
- Real GPU, trackpad feel, mobile widths below `lg` (the scatter renders, the ring is hidden),
  dark mode (the site is light only).
- The pre-existing footer copy says fixes are "checked in disposable containers". Validation is
  static only today. Left unchanged as out of scope; flagged to the user.

## Follow-up: distinct compositions (f754b03) and honest copy (d42a505)
- The user found sections too similar. Five shared "heading left, node list right". Redesigned with
  the impeccable layout pass, keeping the Branch Graph world:
  - Problem: full-bleed scatter band plus a four-column problem/answer row.
  - CI: an inverted ink band with horizontal swimlanes.
  - Architecture: an authority table (Model / Platform / You rails).
  - Close: centred, with the ring above the headline.
- The hero, footer and metadata no longer claim container validation.
- Verified: tsc, eslint, vitest 248/248, Playwright site 5 passed 1 skipped, headless screenshots at
  1440 and 390 with no console errors.
