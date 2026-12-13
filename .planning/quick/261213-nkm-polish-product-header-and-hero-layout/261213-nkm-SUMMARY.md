---
quick_id: 261213-nkm
status: complete
branch: feat/marketing-only-mode
commits: [70049ad]
date: 2026-12-13
---

# Summary: responsive polish of /product (Impeccable polish + adapt)

Scope grew mid-task at the user's request from header/hero to all /product pages on phones and tablets.

## Found (measured, not guessed)
- 768px header: desktop nav at md, every item wrapped; brand collided with nav.
- 390px /product: four sections wider than the viewport and clipped (demo 464px, capabilities 398px, CI text 436px, control-plane 576px): bare `grid` implicit columns sized to wide children.
- Hero labels overlapped ("Full scan" over "Finding") and clipped at edges; one hung into the log ticker.
- Authority table scrolled sideways at 390px with no affordance.

## Changes
See commit 70049ad. New: `label-layout.ts` (pure, 8 tests), `site-scroll-x` CSS.

## Verification (actual)
- vitest 266/266, tsc 0, eslint 0, next build ok in default and marketing-only modes.
- Overflow probe (Playwright, every element vs viewport, excluding real scroll containers): 0 clipped elements on all 4 pages at 360/390/768/1024/1440, both modes.
- Screenshots reviewed: hero 390/768/1024/1180/1440, scroll-through of /product at 390, sections at 768, mobile menu at 390/768.
- Marketing build: /, /login, /dashboard 307 to /product; 0 /login links.

## Not done
- Firefox has no scroll-driven animations: scrollers show without the edge fade there (no regression).
- No real-device testing (iOS Safari, Android Chrome); emulated viewports only.
