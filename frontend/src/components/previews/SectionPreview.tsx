import { useCallback, useMemo } from "react";
import PreviewCanvas from "./PreviewCanvas";
import {
  buildAngle,
  drawAngle,
  type AngleKind,
} from "../../cad/preview/angleSection";
import {
  drawChannel,
  type ChannelKind,
} from "../../cad/preview/channelSection";

export type SectionType =
  | "Angle"
  | "Channel"
  | "Double Channel"
  | "Double Angle Long Leg"
  | "Double Angle Short Leg";

interface Props {
  sectionType: SectionType;
}

const MOCK_DIMENSIONS = {
  Angle: "100 x 100 x 10",
  Channel: "100 x 50 x 6",
  "Double Channel": "100 x 50 x 6",
  "Double Angle Long Leg": "100 x 75 x 10",
  "Double Angle Short Leg": "100 x 75 x 10",
};

export default function SectionPreview({ sectionType }: Props) {
  const designation = MOCK_DIMENSIONS[sectionType];

  const angleKind: AngleKind | null = useMemo(() => {
    if (sectionType === "Angle") return "angle";
    if (sectionType === "Double Angle Long Leg") return "double_long";
    if (sectionType === "Double Angle Short Leg") return "double_short";
    return null;
  }, [sectionType]);

  const channelKind: ChannelKind | null = useMemo(() => {
    if (sectionType === "Channel") return "channel";
    if (sectionType === "Double Channel") return "double_channel";
    return null;
  }, [sectionType]);

  const angleModel = useMemo(
    () => (angleKind ? buildAngle(designation, angleKind) : null),
    [designation, angleKind],
  );

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      if (angleModel) {
        drawAngle(ctx, angleModel, w, h);
      } else if (channelKind) {
        drawChannel(ctx, designation, channelKind, w, h);
      }
    },
    [angleModel, channelKind, designation],
  );

  return <PreviewCanvas draw={draw} height={220} />;
}
