---
quick_id: 261213-nkm
slug: polish-product-header-and-hero-layout
date: 2026-12-13
branch: feat/marketing-only-mode
mode: quick
skill: impeccable polish
---

# Polish /product header and hero layout

Evidence (screenshots 390/768/1440 before): at 768 the desktop header nav switches on at `md`
and every link and CTA wraps to two lines, brand collides with "Product"; graph labels overlap
("Full scan, 131 rules" drawn over "Finding: SQL injection") and clip at the right edge
("Model proposes a fix"); on mobile the "Example data" caption crowds the headline.

## Tasks
1. Header: desktop nav + CTAs from `lg`; menu button below `lg`; `whitespace-nowrap`; brand link
   vertically centred like the nav.
2. Hero labels: per-frame layout pass that hides lower-priority labels on collision, hides labels
   whose node is off-stage and shifts a chip that would clip back inside the stage. Widths cached,
   re-measured on resize and font load.
3. Hero copy: more top space on mobile so the caption and headline separate.

## Acceptance
- Screenshots at 390, 768, 1024, 1440 in default and marketing-only builds: no wrapped header
  items, no overlapping or clipped labels, caption clear of headline.
- Unit tests for the label layout helper; tsc, eslint, vitest, next build pass.
