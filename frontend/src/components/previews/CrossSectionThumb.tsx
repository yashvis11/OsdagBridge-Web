/**
 * CrossSectionThumb.tsx
 *
 * Small, non-interactive cross-section for the Additional Inputs tabs: the same drawing as the
 * main CAD, fitted to a fixed-height box, with no dimensions, no hover and no zoom buttons.
 * Pass highlightGirder (0-based) in params to draw one girder green.
 */
import { useCallback, useMemo } from "react";
import PreviewCanvas from "./PreviewCanvas";
import { buildCrossSection, drawCrossSection } from "../../cad/crossSection";
import { fitView } from "../../cad/geometry";
import type { FormValues } from "../../types/cad";

interface Props {
  params: FormValues;
  height?: number;
}

export default function CrossSectionThumb({ params, height = 160 }: Props) {
  const key = JSON.stringify(params);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const model = useMemo(() => buildCrossSection(params), [key]);
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const view = fitView(model.bounds, w, h, { l: 14, r: 14, t: 14, b: 14 });
      drawCrossSection(ctx, model, view, null);
    },
    [model],
  );
  return <PreviewCanvas draw={draw} height={height} />;
}
