import { useState } from "react";
import type { CSSProperties } from "react";

import SectionPreview, {
  type SectionType,
} from "../components/previews/SectionPreview";

import CrossBracingPreview from "../components/previews/CrossBracingPreview";

import type { BracingArrangement } from "../cad/preview/crossBracing";
import { typicalSectionInputs } from "../cad/preview/adapter";
import TypicalSectionPanel from "../components/previews/TypicalSectionPanel";
import "../components/previews/preview.css"; 
import { girderDetailsInputs } from "../cad/preview/adapter";
import GirderDetailsPanel from "../components/previews/GirderDetailsPanel";

const card: CSSProperties = {
  border: "1px solid var(--border-color)",
  borderRadius: 6,
  padding: 16,
  background: "var(--bg-surface)",
  minWidth: 0,
};

const SECTION_TYPES: SectionType[] = [
  "Angle",
  "Channel",
  "Double Channel",
  "Double Angle Long Leg",
  "Double Angle Short Leg",
];

const BRACING_TYPES: BracingArrangement[] = ["X-Bracing", "K-Bracing"];

export default function AdditionalInputsDemo() {
  const [bracingType, setBracingType] =
    useState<BracingArrangement>("X-Bracing");

  const [bracing, setBracing] = useState<SectionType>("Double Angle Long Leg");

  const [topChord, setTopChord] = useState<SectionType>(
    "Double Angle Long Leg",
  );

  const [bottomChord, setBottomChord] = useState<SectionType>(
    "Double Angle Long Leg",
  );

  const renderSelector = <T extends string>(
    label: string,
    value: T,
    options: T[],
    onChange: (value: T) => void,
  ) => (
    <label style={{ display: "grid", gap: 6, marginBottom: 12 }}>
      <strong>{label}</strong>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        style={{
          padding: 8,
          width: "100%",
          minHeight: 38,
        }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div
      className="preview-form"
      style={{ height: "100vh", overflowY: "auto" }}
    >
      <div
        className="additional-inputs-demo"
        style={{
          padding: 16,
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        }}
      >
        <section style={{ ...card, gridColumn: "1 / -1" }}>
          <h4>Girder Details</h4>
          <GirderDetailsPanel data={girderDetailsInputs()} />
        </section>
        <section style={{ ...card, gridColumn: "1 / -1" }}>
          <h4>Typical Section Details</h4>
          <TypicalSectionPanel basic={typicalSectionInputs()} />
        </section>
        {/* Overall bracing arrangement */}
        <section
          style={{
            ...card,
            gridColumn: "1 / -1",
          }}
        >
          <h4 style={{ marginTop: 0 }}>Type of Bracing</h4>

          {renderSelector(
            "Bracing Arrangement",
            bracingType,
            BRACING_TYPES,
            setBracingType,
          )}

          <CrossBracingPreview arrangement={bracingType} />
        </section>

        {/* Individual bracing section */}
        <section style={card}>
          {renderSelector(
            "Bracing Section Type",
            bracing,
            SECTION_TYPES,
            setBracing,
          )}

          <h4>Bracing Section CAD</h4>

          <SectionPreview sectionType={bracing} />
        </section>

        {/* Top chord */}
        <section style={card}>
          {renderSelector(
            "Top Chord Section Type",
            topChord,
            SECTION_TYPES,
            setTopChord,
          )}

          <h4>Top Chord CAD</h4>

          <SectionPreview sectionType={topChord} />
        </section>

        {/* Bottom chord */}
        <section style={card}>
          {renderSelector(
            "Bottom Chord Section Type",
            bottomChord,
            SECTION_TYPES,
            setBottomChord,
          )}

          <h4>Bottom Chord CAD</h4>

          <SectionPreview sectionType={bottomChord} />
        </section>
      </div>
    </div>
  );
}
