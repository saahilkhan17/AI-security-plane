/**
 * Placement for the hero's node labels, recomputed every frame from projected node positions.
 *
 * Labels are absolutely positioned chips hung off their node by a stem. At narrow widths and
 * steep camera angles neighbouring chips overlap and edge chips clip, so this pass decides,
 * per frame and in priority order, which chips are shown and how far each chip slides
 * horizontally to stay inside the stage. Pure: no DOM access, so it is unit-testable.
 */

/** Rendered chip height: 4px padding top and bottom around a 16px line. */
export const CHIP_HEIGHT = 24;
/** Distance between the node centre and the start of the stem (the `top-6` / `bottom-6` offset). */
const STEM_OFFSET = 24;
/** The chip's `mt-1` / `mb-1` between stem and chip. */
const STEM_GAP = 4;

export interface LabelInput {
  id: string;
  /** Projected node centre, in stage pixels. */
  x: number;
  y: number;
  /** Measured chip width; 0 means the chip is not rendered (e.g. hidden by CSS at this size). */
  width: number;
  /** Whether the chip hangs below its node (fix lane) or above it (main lane). */
  below: boolean;
  /** Stem length in pixels. */
  stem: number;
  /** Higher wins when two chips would overlap. */
  priority: number;
}

export interface LabelPlacement {
  visible: boolean;
  /** Horizontal shift of the chip (not the stem) that keeps it inside the stage. */
  shift: number;
}

interface Rect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function overlaps(a: Rect, b: Rect, gap: number): boolean {
  return (
    a.left < b.right + gap &&
    a.right > b.left - gap &&
    a.top < b.bottom + gap &&
    a.bottom > b.top - gap
  );
}

export function layoutLabels(
  labels: readonly LabelInput[],
  stageWidth: number,
  {
    edge = 12,
    gap = 4,
    floor = Number.POSITIVE_INFINITY,
  }: { edge?: number; gap?: number; floor?: number } = {},
): Map<string, LabelPlacement> {
  const result = new Map<string, LabelPlacement>();
  const placed: Rect[] = [];
  const ordered = [...labels].sort((a, b) => b.priority - a.priority);

  for (const label of ordered) {
    const onStage = label.x >= 0 && label.x <= stageWidth;
    if (!onStage || label.width <= 0) {
      result.set(label.id, { visible: false, shift: 0 });
      continue;
    }

    const half = label.width / 2;
    let shift = 0;
    if (label.x - half < edge) shift = edge - (label.x - half);
    else if (label.x + half > stageWidth - edge) shift = stageWidth - edge - (label.x + half);

    const reach = STEM_OFFSET + label.stem + STEM_GAP;
    const top = label.below ? label.y + reach : label.y - reach - CHIP_HEIGHT;
    const rect: Rect = {
      left: label.x - half + shift,
      right: label.x + half + shift,
      top,
      bottom: top + CHIP_HEIGHT,
    };

    // A chip that would hang into the log ticker at the fold is hidden, not overlapped.
    if (rect.bottom > floor || placed.some((other) => overlaps(rect, other, gap))) {
      result.set(label.id, { visible: false, shift: 0 });
      continue;
    }
    placed.push(rect);
    result.set(label.id, { visible: true, shift });
  }
  return result;
}
