import { useCallback } from "react";
import PreviewCanvas from "./PreviewCanvas";
import {
  drawCrossBracing,
  type BracingArrangement,
} from "../../cad/preview/crossBracing";

interface Props {
  arrangement: BracingArrangement;
}

export default function CrossBracingPreview({ arrangement }: Props) {
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      drawCrossBracing(ctx, arrangement, w, h);
    },
    [arrangement],
  );

  return <PreviewCanvas draw={draw} height={220} />;
}
