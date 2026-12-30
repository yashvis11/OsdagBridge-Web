/**
 * GirderDetailsPanel.tsx
 *
 * Mock stand-in for the Girder Details tab. It holds the selection and the typed values, and
 * feeds the three previews: cross-section or side view (with the selected girder or member
 * highlighted) and the welded or rolled I-section. When the Additional Inputs form is merged,
 * the useState lines are replaced by store reads and the previews stay as they are.
 */
import { useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import CrossSectionThumb from "./CrossSectionThumb";
import GirderSidePreview from "./GirderSidePreview";
import ISectionPreview from "./ISectionPreview";
import { solveTypicalSection } from "../../cad/preview/typicalSection";
import {
  defaultSegments,
  defaultValues,
  girderLabel,
  sectionPreview,
  type GirderDetailsData,
  type SectionValues,
} from "../../cad/preview/girderDetails";

const box: CSSProperties = {
  border: "1px solid var(--border-color)",
  borderRadius: 8,
  padding: 12,
  background: "var(--bg-surface)",
};
const field: CSSProperties = {
  width: "100%",
  padding: "6px 10px",
  borderRadius: 4,
  boxSizing: "border-box",
  border: "1px solid var(--border-color)",
  background: "var(--bg-surface)",
  color: "var(--text-main)",
};
const row: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "190px 1fr",
  alignItems: "center",
  gap: 8,
  marginBottom: 8,
};

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div style={row}>
    <label>{label}</label>
    {children}
  </div>
);
const Text = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => (
  <input
    style={field}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    inputMode="decimal"
  />
);
const Pick = ({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) => (
  <select
    style={field}
    value={value}
    onChange={(e) => onChange(e.target.value)}
  >
    {options.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </select>
);
const same = (v: string) => ({ value: v, label: v });

export default function GirderDetailsPanel({
  data,
}: {
  data: GirderDetailsData;
}) {
  const n = data.girders;
  const [girder, setGirder] = useState(Math.min(5, n)); // 1-based, as in the dropdown
  const [member, setMember] = useState("");
  const [view, setView] = useState<"cross" | "side">("cross");
  const [values, setValues] = useState<Record<string, SectionValues>>({}); // typed values, per member

  const segments = data.segments[girder] ?? defaultSegments(girder, data.span);
  const memberIds = segments.map((s) => s.id);
  const activeMember = memberIds.includes(member) ? member : memberIds[0];
  const v = values[activeMember] ?? defaultValues(data);
  const patch = (p: Partial<SectionValues>) =>
    setValues((prev) => ({
      ...prev,
      [activeMember]: { ...(prev[activeMember] ?? defaultValues(data)), ...p },
    }));

  // the bridge for the cross-section: n girders, with the selected one drawn green
  const crossParams = useMemo(() => {
    const { params } = solveTypicalSection(data.basic, {
      girders: n,
      girderSpacing: NaN,
      changed: "girders",
      deckThicknessMm: 250,
      footpathWidth: data.basic.footpath === "None" ? 0 : 1.5,
      footpathThicknessMm: 100,
    });
    return { ...params, highlightGirder: girder - 1, showDimensions: false };
  }, [data, n, girder]);

  const preview = sectionPreview(v, data.rolled);
  const viewBtn = (id: "cross" | "side", text: string) => (
    <button
      onClick={() => setView(id)}
      style={{
        ...field,
        width: "100%",
        cursor: "pointer",
        fontWeight: view === id ? 600 : 400,
        borderColor: view === id ? "var(--text-main)" : "var(--border-color)",
      }}
    >
      {text}
    </button>
  );

  return (
    <div className="preview-form" style={{ display: "grid", gap: 16 }}>
      <div style={{ ...box, display: "flex", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {view === "cross" ? (
            <CrossSectionThumb params={crossParams} />
          ) : (
            <GirderSidePreview segments={segments} selectedId={activeMember} />
          )}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            width: 130,
          }}
        >
          {viewBtn("cross", "Cross Section")}
          {viewBtn("side", "Side View")}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          alignItems: "start",
        }}
      >
        <div style={{ display: "grid", gap: 16 }}>
          <div style={box}>
            <h4>Girder Overview</h4>
            <Row label="Select Girder:">
              <Pick
                value={String(girder)}
                options={Array.from({ length: n }, (_, i) => ({
                  value: String(i + 1),
                  label: girderLabel(i, n),
                }))}
                onChange={(g) => {
                  setGirder(Number(g));
                  setMember("");
                }}
              />
            </Row>
            <Row label="Total Span (m):">
              <input
                style={{ ...field, opacity: 0.7 }}
                value={data.span}
                readOnly
              />
            </Row>
          </div>

          <div style={box}>
            <h4>Section Inputs</h4>
            <Row label="Member ID:">
              <Pick
                value={activeMember}
                options={memberIds.map(same)}
                onChange={setMember}
              />
            </Row>
            <Row label="Type:">
              <Pick
                value={v.type}
                options={[same("Welded"), same("Rolled")]}
                onChange={(t) => patch({ type: t as SectionValues["type"] })}
              />
            </Row>
            {v.type === "Welded" ? (
              <>
                <Row label="Symmetry:">
                  <Pick
                    value={v.symmetry}
                    options={[
                      same("Girder Symmetric"),
                      same("Girder Unsymmetric"),
                    ]}
                    onChange={(s) =>
                      patch({ symmetry: s as SectionValues["symmetry"] })
                    }
                  />
                </Row>
                <Row label="Total Depth, d (mm):">
                  <Text value={v.depth} onChange={(x) => patch({ depth: x })} />
                </Row>
                <Row label="Width of Top Flange (mm):">
                  <Text value={v.topW} onChange={(x) => patch({ topW: x })} />
                </Row>
                <Row label="Top Flange Thickness (mm):">
                  <Text value={v.topT} onChange={(x) => patch({ topT: x })} />
                </Row>
                {v.symmetry === "Girder Unsymmetric" && (
                  <>
                    <Row label="Width of Bottom Flange (mm):">
                      <Text
                        value={v.botW}
                        onChange={(x) => patch({ botW: x })}
                      />
                    </Row>
                    <Row label="Bottom Flange Thickness (mm):">
                      <Text
                        value={v.botT}
                        onChange={(x) => patch({ botT: x })}
                      />
                    </Row>
                  </>
                )}
                <Row label="Web Thickness (mm):">
                  <Text value={v.webT} onChange={(x) => patch({ webT: x })} />
                </Row>
              </>
            ) : (
              <Row label="IS Section:">
                <Pick
                  value={v.isSection}
                  options={Object.keys(data.rolled).map(same)}
                  onChange={(s) => patch({ isSection: s })}
                />
              </Row>
            )}
          </div>
        </div>

        <div style={box}>
          <ISectionPreview
            inputs={preview.inputs}
            welded={preview.welded}
            caption={preview.caption}
          />
        </div>
      </div>
    </div>
  );
}
