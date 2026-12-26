/**
 * TypicalSectionPanel.tsx
 *
 * Mock stand-in for the Typical Section Details tab: the preview plus the inputs that drive it.
 * When the Additional Inputs form is merged, the local state below is replaced by values from the
 * store; solveTypicalSection() and TypicalSectionPreview stay as they are.
 */
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import TypicalSectionPreview from "./TypicalSectionPreview";
import {
  solveTypicalSection,
  type TypicalBasic,
} from "../../cad/preview/typicalSection";
import { fmt } from "../../cad/num";

interface Props {
  basic: TypicalBasic & {
    girders?: number;
    deckThicknessMm?: number;
    footpathWidth?: number;
    footpathThicknessMm?: number;
  };
}

const input: CSSProperties = {
  width: "100%",
  padding: "6px 10px",
  borderRadius: 4,
  boxSizing: "border-box",
  border: "1px solid var(--border-color)",
  background: "var(--bg-surface)",
  color: "var(--text-main)",
};
const readOnly: CSSProperties = { ...input, opacity: 0.7 };
const row: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "160px 1fr",
  alignItems: "center",
  gap: 8,
};
const toNum = (s: string): number => (s.trim() === "" ? NaN : Number(s));

export default function TypicalSectionPanel({ basic }: Props) {
  const hasFootpath = basic.footpath !== "None";
  const [n, setN] = useState(String(basic.girders ?? 8));
  const [spacing, setSpacing] = useState("");
  const [changed, setChanged] = useState<"girders" | "spacing">("girders");
  const [deckT, setDeckT] = useState(String(basic.deckThicknessMm ?? 250));
  const [fpW, setFpW] = useState(String(basic.footpathWidth ?? 1.5));
  const [fpT, setFpT] = useState(String(basic.footpathThicknessMm ?? 100));

  const result = useMemo(
    () =>
      solveTypicalSection(basic, {
        girders: toNum(n),
        girderSpacing: toNum(spacing),
        changed,
        deckThicknessMm: toNum(deckT) > 0 ? toNum(deckT) : 250,
        footpathWidth: hasFootpath && toNum(fpW) >= 0 ? toNum(fpW) : 0,
        footpathThicknessMm: toNum(fpT) > 0 ? toNum(fpT) : 100,
      }),
    [basic, n, spacing, changed, deckT, fpW, fpT, hasFootpath],
  );
  const { solved, error } = result;

  // editing a number box switches which of the two girder fields drives the layout
  const onGirders = (v: string) => {
    setN(v);
    setChanged("girders");
  };
  const onSpacing = (v: string) => {
    setSpacing(v);
    setChanged("spacing");
  };
  const shownSpacing = changed === "spacing" ? spacing : fmt(solved.spacing, 2);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <TypicalSectionPreview params={result.params} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px 32px",
        }}
      >
        <div style={row}>
          <label>No. of Girders:</label>
          <input
            style={input}
            value={n}
            onChange={(e) => onGirders(e.target.value)}
            inputMode="numeric"
          />
        </div>
        <div style={row}>
          <label>Girder Spacing (m):</label>
          <input
            style={input}
            value={shownSpacing}
            onChange={(e) => onSpacing(e.target.value)}
            inputMode="decimal"
          />
        </div>
        <div style={row}>
          <label>Deck Overhang Width (m):</label>
          <input style={readOnly} value={fmt(solved.overhang, 2)} readOnly />
        </div>
        <div style={row}>
          <label>Overall Bridge Width (m):</label>
          <input style={readOnly} value={fmt(solved.overall, 2)} readOnly />
        </div>
      </div>
      {error && (
        <div role="alert" style={{ color: "#c0392b", fontSize: 13 }}>
          {error}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px 32px",
        }}
      >
        <div style={row}>
          <label>Deck Thickness (mm):</label>
          <input
            style={input}
            value={deckT}
            onChange={(e) => setDeckT(e.target.value)}
            inputMode="decimal"
          />
        </div>
        <div />
        <div style={row}>
          <label>Footpath Width (m):</label>
          <input
            style={hasFootpath ? input : readOnly}
            value={hasFootpath ? fpW : "0.00"}
            onChange={(e) => setFpW(e.target.value)}
            disabled={!hasFootpath}
            inputMode="decimal"
          />
        </div>
        <div style={row}>
          <label>Footpath Thickness (mm):</label>
          <input
            style={hasFootpath ? input : readOnly}
            value={fpT}
            onChange={(e) => setFpT(e.target.value)}
            disabled={!hasFootpath}
            inputMode="decimal"
          />
        </div>
      </div>
    </div>
  );
}
