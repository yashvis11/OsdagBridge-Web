import { useCallback, useMemo } from "react";
import PreviewCanvas from "./PreviewCanvas";
import {
  buildSide,
  drawSide,
  type Segment,
} from "../../cad/preview/girderSide";

interface Props {
  segments: Segment[];
  selectedId: string;
}

export default function GirderSidePreview({ segments, selectedId }: Props) {
  const key = JSON.stringify(segments);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const model = useMemo(
    () => buildSide(segments, selectedId),
    [key, selectedId],
  );
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      drawSide(ctx, model, w, h),
    [model],
  );
  return <PreviewCanvas draw={draw} height={160} />;
}
