/**
 * TypicalSectionPreview.tsx
 *
 * Cross-section preview for the Typical Section Details tab. It is the same drawing as the
 * main CAD (cad/crossSection.ts) shown in a fixed-height box, so it has the same dimension
 * labels, hover highlighting and +/-/fit buttons, and redraws whenever `params` changes.
 */
import { useMemo } from "react";
import CadCanvas from "../viewports/CadCanvas";
import { buildCrossSection, drawCrossSection } from "../../cad/crossSection";
import type { FormValues } from "../../types/cad";

interface Props {
  params: FormValues;
  height?: number;
}

export default function TypicalSectionPreview({ params, height = 340 }: Props) {
  const key = JSON.stringify(params);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const model = useMemo(() => buildCrossSection(params), [key]);
  return (
    <div
      style={{
        position: "relative",
        height,
        border: "1px solid var(--border-color)",
        borderRadius: 8,
        overflow: "hidden",
      }}
    >
      <CadCanvas model={model} draw={drawCrossSection} />
    </div>
  );
}
