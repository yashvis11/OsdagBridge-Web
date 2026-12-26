import { CAD } from "../style";
import { PV, fillColor } from "./previewDraw";

type Ctx = CanvasRenderingContext2D;

export type BracingArrangement = "X-Bracing" | "K-Bracing";

export function drawCrossBracing(
  ctx: Ctx,
  arrangement: BracingArrangement,
  w: number,
  h: number,
): void {
  ctx.save();

  const left = w * 0.2;
  const right = w * 0.8;
  const top = h * 0.25;
  const bottom = h * 0.68;
  const middle = (left + right) / 2;

  ctx.strokeStyle = CAD.ink;
  ctx.fillStyle = fillColor();
  ctx.lineWidth = 2;
  ctx.lineJoin = "miter";

  const line = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  // Girder supports
  line(left, top - 15, left, bottom + 15);
  line(right, top - 15, right, bottom + 15);

  // Top and bottom horizontal members
  line(left, top, right, top);
  line(left, bottom, right, bottom);

  // Top and bottom support plates
  const plateWidth = 38;
  const plateHeight = 9;

  for (const x of [left, right]) {
    ctx.fillRect(x - plateWidth / 2, top - 24, plateWidth, plateHeight);
    ctx.strokeRect(x - plateWidth / 2, top - 24, plateWidth, plateHeight);

    ctx.fillRect(x - plateWidth / 2, bottom + 15, plateWidth, plateHeight);
    ctx.strokeRect(x - plateWidth / 2, bottom + 15, plateWidth, plateHeight);
  }

  // Bracing arrangement
  if (arrangement === "X-Bracing") {
    line(left, top, right, bottom);
    line(left, bottom, right, top);
  } else {
    // K-Bracing: diagonals meet at the centre of the bottom chord
    line(left, top, middle, bottom);
    line(middle, bottom, right, top);
  }

  // Labels
  ctx.fillStyle = PV.green;
  ctx.font = "bold 12px Arial";
  ctx.textAlign = "center";

  ctx.fillText("Girder G1", left, bottom + 48);
  ctx.fillText("Girder G2", right, bottom + 48);

  ctx.font = "bold 15px Arial";
  ctx.fillText("B1M1 - B1M6", middle, bottom + 48);

  ctx.restore();
}
