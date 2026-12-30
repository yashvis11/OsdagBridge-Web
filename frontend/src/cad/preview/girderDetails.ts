/**
 * girderDetails.ts
 *
 * Pure helpers for the Girder Details tab: girder labels, default members and section values,
 * and the conversion from what the user typed to what the I-section preview draws.
 */
import type { Segment } from "./girderSide";
import type { TypicalBasic } from "./typicalSection";

export interface RolledSection {
  depth: number;
  flangeWidth: number;
  flangeThickness: number;
  webThickness: number;
  rootRadius?: number;
  toeRadius?: number; // from the section catalogue; the preview uses minimum radii without them
}

export interface GirderDetailsData {
  basic: TypicalBasic; // the bridge the girders belong to
  girders: number;
  span: number;
  segments: Record<number, Segment[]>; // overrides by girder number; the default is one member
  welded: {
    depth: number;
    topFlangeWidth: number;
    topFlangeThickness: number;
    bottomFlangeWidth: number;
    bottomFlangeThickness: number;
    webThickness: number;
  };
  rolled: Record<string, RolledSection>;
}

// What is typed in the boxes, kept as text so partial input like "11" or "" does not break anything.
export interface SectionValues {
  type: "Welded" | "Rolled";
  symmetry: "Girder Symmetric" | "Girder Unsymmetric";
  depth: string;
  topW: string;
  topT: string;
  botW: string;
  botT: string;
  webT: string;
  isSection: string;
}

export const girderLabel = (index: number, n: number): string =>
  `Girder ${index + 1} (${index === 0 || index === n - 1 ? "Exterior" : "Interior"})`;

export const defaultSegments = (girder: number, span: number): Segment[] => [
  { id: `G${girder}M1`, start: 0, end: span },
];

export const defaultValues = (d: GirderDetailsData): SectionValues => ({
  type: "Welded",
  symmetry: "Girder Unsymmetric",
  depth: String(d.welded.depth),
  topW: String(d.welded.topFlangeWidth),
  topT: String(d.welded.topFlangeThickness),
  botW: String(d.welded.bottomFlangeWidth),
  botT: String(d.welded.bottomFlangeThickness),
  webT: String(d.welded.webThickness),
  isSection: Object.keys(d.rolled)[0] ?? "",
});

const num = (s: string): number => (s.trim() === "" ? NaN : Number(s)); // NaN counts as "missing" in the drawing

export function sectionPreview(
  v: SectionValues,
  rolled: Record<string, RolledSection>,
) {
  if (v.type === "Rolled") {
    const r = rolled[v.isSection];
    if (!r)
      return {
        inputs: {} as Record<string, unknown>,
        welded: false,
        caption: "",
      }; // empty: shows the placeholder
    return {
      inputs: {
        depth: r.depth,
        topFlangeWidth: r.flangeWidth,
        topFlangeThickness: r.flangeThickness,
        bottomFlangeWidth: r.flangeWidth,
        bottomFlangeThickness: r.flangeThickness,
        webThickness: r.webThickness,
        rootRadius: r.rootRadius,
        toeRadius: r.toeRadius,
      } as Record<string, unknown>,
      welded: false,
      caption: `Rolled Section • ${v.isSection}`,
    };
  }
  const sym = v.symmetry === "Girder Symmetric"; // symmetric: the bottom flange copies the top flange
  return {
    inputs: {
      depth: num(v.depth),
      topFlangeWidth: num(v.topW),
      topFlangeThickness: num(v.topT),
      bottomFlangeWidth: sym ? num(v.topW) : num(v.botW),
      bottomFlangeThickness: sym ? num(v.topT) : num(v.botT),
      webThickness: num(v.webT),
    } as Record<string, unknown>,
    welded: true,
    caption: "Welded girder preview",
  };
}
