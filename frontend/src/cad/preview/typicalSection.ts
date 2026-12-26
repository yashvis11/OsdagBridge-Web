/**
 * typicalSection.ts
 *
 * Solves the Typical Section Details inputs and builds the values the cross-section drawing needs.
 * Port of BridgeConfigurationSolver._solve_layout (initial_sizing.py), for the two editable fields:
 *   - "girders" changed: spacing = overall / n, overhang = spacing / 2
 *   - "spacing" changed: n stays, overhang = (overall - (n - 1) * spacing) / 2
 * The overall width comes from the basic inputs, so it is read-only here.
 */
import { computeLayout } from "../layout";
import type { FormValues } from "../../types/cad";

export interface TypicalBasic {
  span: number; // must be > 0, otherwise the labels fall back to placeholders
  carriagewayWidth: number;
  footpath: string; // "None" | "Single Side" | "Both Sides"
  includeMedian: string; // "Yes" | "No"
}

export interface TypicalEdits {
  girders: number;
  girderSpacing: number;
  changed: "girders" | "spacing"; // which of the two the user edited last
  deckThicknessMm: number;
  footpathWidth: number; // m
  footpathThicknessMm: number;
}

export interface TypicalSolved {
  overall: number;
  n: number;
  spacing: number;
  overhang: number;
}
export interface TypicalResult {
  params: FormValues;
  solved: TypicalSolved;
  error: string | null;
}

const MIN_SPACING = 1.0; // desktop MIN_GIRDER_SPACING (m)
const r4 = (v: number): number => Math.round(v * 1e4) / 1e4; // the desktop rounds to 4 decimals

export function solveTypicalSection(
  basic: TypicalBasic,
  edits: TypicalEdits,
): TypicalResult {
  const base: FormValues = {
    span: basic.span,
    carriagewayWidth: basic.carriagewayWidth,
    footpath: basic.footpath,
    includeMedian: basic.includeMedian,
    footpathWidth: edits.footpathWidth,
    footpathThicknessMm: edits.footpathThicknessMm,
    deckThicknessMm: edits.deckThicknessMm,
  };
  const overall = computeLayout(base).overall; // girders are not given yet: only the width is used

  let error: string | null = null;
  const nRaw = Math.round(edits.girders);
  if (!(nRaw >= 2)) error = "Number of girders must be at least 2.";
  const n = nRaw >= 2 ? nRaw : 2;

  // default: the "girders" case
  let spacing = overall / n;
  let overhang = spacing / 2;

  if (edits.changed === "spacing" && edits.girderSpacing > 0) {
    const oh = (overall - (n - 1) * edits.girderSpacing) / 2;
    if (oh < 0) {
      error = `Spacing ${edits.girderSpacing.toFixed(3)} m is too large for ${n} girders. Reduce spacing or number of girders.`;
    } else {
      spacing = edits.girderSpacing;
      overhang = oh;
    }
  }
  if (!error && spacing < MIN_SPACING) {
    error = `${n} girders requires spacing = ${spacing.toFixed(3)} m, which is below the minimum (${MIN_SPACING.toFixed(2)} m).`;
  }

  return {
    params: { ...base, girders: n, overhang: r4(overhang) },
    solved: { overall, n, spacing: r4(spacing), overhang: r4(overhang) },
    error,
  };
}
