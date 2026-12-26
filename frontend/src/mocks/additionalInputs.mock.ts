/**
 * additionalInputs.mock.ts
 *
 * Mock values for the Additional Inputs previews, used until the Additional Inputs PR is merged.
 * The numbers come from the desktop screenshots (bridge: span 20 m, 8 girders, welded unsymmetric
 * girder, X bracing with double angle 100 x 100 x 10). Field names match what the preview
 * components take, not the store keys, so nothing here depends on the other PR.
 */
export const MOCK = {
  typicalSection: {
    span: 20, carriagewayWidth: 17, girders: 10, deckThicknessMm: 250,
    footpath: "None", includeMedian: "No",
    footpathWidth: 1.5, footpathThicknessMm: 100,
  },
  girder: {
    id: "G1M1",
    selectedGirder: 0, // 0-based, drawn green in the cross-section
    welded: true,
    depth: 1120,
    topFlangeWidth: 340,
    topFlangeThickness: 18,
    bottomFlangeWidth: 340,
    bottomFlangeThickness: 18,
    webThickness: 12,
    segments: [{ id: "G1M1", start: 0, end: 20 }],
  },
  stiffener: {
    memberId: "G1M1",
    span: 20,
    bearingCount: 4,
    bearingSpacing: 100,
    bearingThickness: 14,
    bearingOutstand: 160,
    intermediate: true,
    intermediateSpacing: 1625,
  },
  bracing: {
    from: "G1",
    to: "G2",
    count: 6,
    type: "X-Bracing",
    spacing: 2.857,
    section: { designation: "100 x 100 x 10", kind: "double_long" as const },
    topChord: {
      enabled: true,
      designation: "100 x 100 x 10",
      kind: "double_long" as const,
    },
    bottomChord: {
      enabled: true,
      designation: "100 x 100 x 10",
      kind: "double_long" as const,
    },
  },
  endDiaphragm: {
    from: "G1",
    to: "G2",
    memberIds: "E1M1 / E1M2",
    type: "Cross Bracing",
    section: { designation: "100 x 100 x 10", kind: "double_long" as const },
  },
};

export type MockInputs = typeof MOCK;
