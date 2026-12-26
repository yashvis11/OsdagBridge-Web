import { useCallback, useMemo } from "react";
import PreviewCanvas from "./PreviewCanvas";
import {
  buildAngle,
  drawAngle,
  type AngleKind,
} from "../../cad/preview/angleSection";

interface Props {
  designation: string;
  kind?: AngleKind;
  r1?: number;
  showTotal?: boolean;
}

export default function AngleSectionPreview({
  designation,
  kind = "double_long",
  r1,
  showTotal = false,
}: Props) {
  const model = useMemo(
    () => buildAngle(designation, kind, { r1, showTotal }),
    [designation, kind, r1, showTotal],
  );
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      drawAngle(ctx, model, w, h),
    [model],
  );
  return <PreviewCanvas draw={draw} height={150} />;
}
