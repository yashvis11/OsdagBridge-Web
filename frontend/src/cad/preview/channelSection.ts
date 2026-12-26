import { CAD } from "../style";
import { drawPlaceholder, fillColor, PV } from "./previewDraw";

type Ctx = CanvasRenderingContext2D;

export type ChannelKind = "channel" | "double_channel";

interface ChannelDimensions {
  depth: number;
  flange: number;
  thickness: number;
}

function parseChannel(designation: string): ChannelDimensions | null {
  const match = designation.match(
    /(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/i,
  );

  if (!match) return null;

  return {
    depth: Number(match[1]),
    flange: Number(match[2]),
    thickness: Number(match[3]),
  };
}

export function drawChannel(
  ctx: Ctx,
  designation: string,
  kind: ChannelKind,
  w: number,
  h: number,
): void {
  const dimensions = parseChannel(designation);

  if (!dimensions) {
    drawPlaceholder(ctx, w, h, "Invalid channel dimensions", "Arial");
    return;
  }

  const { depth, flange, thickness } = dimensions;

  const totalWidth = kind === "double_channel" ? flange * 2 : flange;

  const scale = Math.min(
    (w - 110) / Math.max(totalWidth, 1),
    (h - 85) / Math.max(depth, 1),
  );

  const px = (value: number) => value * scale;

  const left = (w - px(totalWidth)) / 2;
  const top = (h - px(depth)) / 2;

  const center = w / 2;

  ctx.save();

  ctx.fillStyle = fillColor();
  ctx.strokeStyle = CAD.ink;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = "miter";

  // Draw one channel. The side determines which direction its flanges extend.
  const drawHalfChannel = (webX: number, side: -1 | 1) => {
    const outerX = webX + side * px(flange);
    const innerX = webX + side * px(thickness);

    ctx.beginPath();
    ctx.moveTo(webX, top);
    ctx.lineTo(outerX, top);
    ctx.lineTo(outerX, top + px(thickness));
    ctx.lineTo(innerX, top + px(thickness));
    ctx.lineTo(innerX, top + px(depth - thickness));
    ctx.lineTo(outerX, top + px(depth - thickness));
    ctx.lineTo(outerX, top + px(depth));
    ctx.lineTo(webX, top + px(depth));
    ctx.closePath();

    ctx.fill();
    ctx.stroke();
  };

  if (kind === "channel") {
    // Single channel: web on the left, flanges extending to the right.
    drawHalfChannel(left, 1);
  } else {
    // Double channel: two channels back-to-back.
    // Their webs meet at the centre, and their flanges extend outwards.
    drawHalfChannel(center, 1);
    drawHalfChannel(center, -1);
  }

  // Dimension annotations
  ctx.fillStyle = PV.green;
  ctx.strokeStyle = PV.green;
  ctx.lineWidth = 1;
  ctx.font = "12px Arial";
  ctx.textAlign = "center";

  ctx.fillText(`H = ${depth} mm`, w / 2, top - 12);

  ctx.fillText(
    `B = ${flange} mm`,
    kind === "channel" ? left + px(flange) / 2 : w / 2,
    top + px(depth) + 22,
  );

  ctx.fillText(`t = ${thickness} mm`, w / 2, h - 10);

  ctx.restore();
}
