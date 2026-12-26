import { useCallback, useMemo } from "react";
import PreviewCanvas from "./PreviewCanvas";
import { buildISection, drawISection } from "../../cad/preview/iSection";

interface Props {
  inputs: Record<string, unknown>;
  welded?: boolean;
  caption?: string;
}

export default function ISectionPreview({
  inputs,
  welded = true,
  caption = "",
}: Props) {
  const key = JSON.stringify(inputs);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const model = useMemo(
    () => buildISection(inputs, welded, caption),
    [key, welded, caption],
  );
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      drawISection(ctx, model, w, h),
    [model],
  );
  return <PreviewCanvas draw={draw} height={260} />;
}
