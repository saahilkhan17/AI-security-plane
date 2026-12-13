import { describe, expect, it } from "vitest";

import { CHIP_HEIGHT, layoutLabels, type LabelInput } from "./label-layout";

const base = { y: 300, width: 120, below: false, stem: 12 } as const;

function label(id: string, x: number, priority: number, extra: Partial<LabelInput> = {}): LabelInput {
  return { id, x, priority, ...base, ...extra };
}

describe("layoutLabels", () => {
  it("keeps labels that do not touch, unshifted", () => {
    const out = layoutLabels([label("a", 200, 1), label("b", 500, 2)], 1000);
    expect(out.get("a")).toEqual({ visible: true, shift: 0 });
    expect(out.get("b")).toEqual({ visible: true, shift: 0 });
  });

  it("hides the lower-priority label when two collide", () => {
    const out = layoutLabels([label("scan", 300, 6), label("finding", 360, 10)], 1000);
    expect(out.get("finding")?.visible).toBe(true);
    expect(out.get("scan")?.visible).toBe(false);
  });

  it("does not treat labels in different vertical bands as colliding", () => {
    const out = layoutLabels(
      [label("top", 300, 1), label("low", 320, 2, { below: true, y: 300 + CHIP_HEIGHT * 4 })],
      1000,
    );
    expect(out.get("top")?.visible).toBe(true);
    expect(out.get("low")?.visible).toBe(true);
  });

  it("pulls a chip that would clip at the right edge back inside the stage", () => {
    const out = layoutLabels([label("merge", 980, 9)], 1000, { edge: 12 });
    // right edge would be 980 + 60 = 1040; must end at 1000 - 12 = 988
    expect(out.get("merge")).toEqual({ visible: true, shift: -52 });
  });

  it("pulls a chip that would clip at the left edge back inside the stage", () => {
    const out = layoutLabels([label("repo", 20, 3)], 1000, { edge: 12 });
    expect(out.get("repo")).toEqual({ visible: true, shift: 52 });
  });

  it("hides labels whose node is off-stage, and labels that are not rendered (zero width)", () => {
    const out = layoutLabels(
      [label("gone", 1100, 9), label("left", -5, 9), label("css-hidden", 400, 9, { width: 0 })],
      1000,
    );
    expect(out.get("gone")?.visible).toBe(false);
    expect(out.get("left")?.visible).toBe(false);
    expect(out.get("css-hidden")?.visible).toBe(false);
  });

  it("checks collisions after shifting, so an edge-shifted chip cannot cover a neighbour", () => {
    const out = layoutLabels([label("edge", 990, 9), label("near", 880, 1)], 1000);
    expect(out.get("edge")?.visible).toBe(true);
    expect(out.get("near")?.visible).toBe(false);
  });
});

describe("layoutLabels floor", () => {
  it("hides a chip that would hang below the floor (into the log ticker)", () => {
    const low = { id: "low", x: 300, y: 700, width: 100, below: true, stem: 40, priority: 5 };
    // chip bottom = 700 + 24 + 40 + 4 + 24 = 792
    expect(layoutLabels([low], 1000, { floor: 784 }).get("low")?.visible).toBe(false);
    expect(layoutLabels([low], 1000, { floor: 800 }).get("low")?.visible).toBe(true);
  });
});
