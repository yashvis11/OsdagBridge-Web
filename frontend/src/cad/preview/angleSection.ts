/**
 * angleSection.ts
 *
 * Angle and double-angle (T) sections with W, H and t dimensions. Port of
 * SectionPreviewWidget (angle part) in widgets/section_viewer.py. Sizes are in millimetres.
 *
 * Geometry is drawn with y pointing up, as on the desktop; the labels are drawn afterwards
 * in screen coordinates so the text is not flipped.
 */
import { CAD } from "../style";
import {
  PV,
  drawPlaceholder,
  fillColor,
  measureSegs,
  paintSegs,
  type Seg,
} from "./previewDraw";

type Ctx = CanvasRenderingContext2D;
const FAMILY = "Arial, sans-serif";

export type AngleKind = "angle" | "double_long" | "double_short";

export interface AngleModel {
  kind: AngleKind;
  a: number;
  b: number;
  t: number; // legs and thickness (mm)
  r1: number; // root radius (mm)
  showTotal: boolean;  //whole width or just one leg 
}

// "100 x 100 x 10", "IS 75x50x8" or "∠ 100 x 100x 10" -> a, b, t
export function parseAngle(      //accepts the designation to get the dimensions 
  designation: string,
): { a: number; b: number; t: number } | null {
  const m = designation.match(
    /(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/i,  //returns the subgroups containing the dimensions
  );
  return m ? { a: Number(m[1]), b: Number(m[2]), t: Number(m[3]) } : null;
}

//returns the angle model with the dimensions 
export function buildAngle(
  designation: string,
  kind: AngleKind,
  opts: { r1?: number; showTotal?: boolean } = {},
): AngleModel | null {
  const d = parseAngle(designation || "");
  if (!d) return null;
  return {
    kind,
    ...d,
    r1: opts.r1 ?? d.t * 1.2,
    showTotal: opts.showTotal ?? false,
  };
}

//commands
type Cmd =
  | ["M", number, number]  //move
  | ["L", number, number]  //draw a line
  | ["Q", number, number, number, number];  //draw a curve 

function pathsFor(m: AngleModel): Cmd[][] {  //drawing path for "angle"
  const { a, b, t, r1 } = m;  //get the values extracted from m
  if (m.kind === "angle") {
    return [
      [
        ["M", 0, 0],
        ["L", a, 0],
        ["L", a, t],
        ["L", t, t],
        ["L", t, b],
        ["L", 0, b],
      ],
    ];
  }
  // double angle: vertical leg back to back, horizontal legs spreading left and right
  const vertical = m.kind === "double_long" ? a : b;
  const horizontal = m.kind === "double_long" ? b : a;
  const one = (s: number): Cmd[] => {  //helper function: s=> horizontal drawing direction(left or right)
    const r = Math.max(Math.min(r1, Math.min(a - t, b - t) / 2), 2);
    return [
      ["M", 0, 0],
      ["L", s * t, 0],
      ["L", s * t, vertical - t - r],
      ["Q", s * t, vertical - t, s * (t + r), vertical - t],
      ["L", s * horizontal, vertical - t],
      ["L", s * horizontal, vertical],
      ["L", 0, vertical],
    ];
  };
  return [one(1), one(-1)];
}

function dimsFor(m: AngleModel): { w: number; h: number; singleSpan: boolean } {  //to display the dimensions 
  const { kind, a, b, showTotal } = m;
  if (kind === "angle") return { w: a, h: b, singleSpan: false };
  if (kind === "double_long")
    return showTotal
      ? { w: b * 2, h: a, singleSpan: false }
      : { w: b, h: a, singleSpan: true };
  return showTotal
    ? { w: a * 2, h: b, singleSpan: false }
    : { w: a, h: b, singleSpan: true };
}

const fmt = (v: number): string =>  //formatting the dimensions for display 
  v === Math.round(v)
    ? String(Math.round(v))
    : v.toFixed(1).replace(/\.0$/, "");

export function drawAngle(
  ctx: Ctx,
  m: AngleModel | null,
  w: number,
  h: number,
): void {
  if (!m) {
    drawPlaceholder(ctx, w, h, "No section", FAMILY);
    return;
  }

  const paths = pathsFor(m);
  const info = dimsFor(m);

  // bounding box (control points included, like QPainterPath.boundingRect)
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const p of paths) {
    for (const c of p) {
      const cs: [number, number][] =
        c[0] === "Q"
          ? [
              [c[1], c[2]],
              [c[3], c[4]],
            ]
          : [[c[1], c[2]]];
      for (const [x, y] of cs) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  const maxDim = Math.max(maxX - minX, maxY - minY);
  const padWorld = Math.max(12, Math.min(26, maxDim * 0.2));
  const cw = maxX - minX + 2 * padWorld,
    ch = maxY - minY + 2 * padWorld;
  const ccx = (minX + maxX) / 2,
    ccy = (minY + maxY) / 2;
  const scale = Math.min(Math.max(w - 36, 1) / cw, Math.max(h - 36, 1) / ch);
  const toDev = (x: number, y: number): [number, number] => [
    w / 2 + (x - ccx) * scale,
    h / 2 - (y - ccy) * scale,
  ];

  const labels: (() => void)[] = []; // drawn after the transform is undone
  const G = PV.green;

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(scale, -scale); // flip y: engineering orientation
  ctx.translate(-ccx, -ccy);

  // outline
  ctx.strokeStyle = CAD.ink;
  ctx.lineWidth = 1.8 / scale;
  ctx.lineJoin = "bevel";
  ctx.fillStyle = fillColor();
  for (const p of paths) {
    ctx.beginPath();
    for (const c of p) {
      if (c[0] === "M") ctx.moveTo(c[1], c[2]);
      else if (c[0] === "L") ctx.lineTo(c[1], c[2]);
      else ctx.quadraticCurveTo(c[1], c[2], c[3], c[4]);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // ---- dimensions (world units for lines, pixels for pens and arrows) ----
  const px = (v: number): number => v / scale;
  const penSet = (): void => {
    ctx.strokeStyle = G;
    ctx.lineWidth = px(0.8);
    ctx.fillStyle = G;
    ctx.setLineDash([]);
  };
  const line = (x1: number, y1: number, x2: number, y2: number): void => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const tri = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
  ): void => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  // label in screen pixels: 9 pt symbol, 6 pt subscript, " = value mm"
  const labelAt = (
    dx: number,
    dy: number,
    sym: string,
    value: string,
    sub: string | undefined,
    align: "left" | "center" | "right",
    valign: "above" | "below" | "none",
  ): void => {
    labels.push(() => {
      const segs: Seg[] = [{ text: sym, size: 12, dy: 0 }];
      if (sub) segs.push({ text: sub, size: 8, dy: 3 });
      segs.push({ text: ` = ${value} mm`, size: 12, dy: 0 });
      let y = dy;
      if (valign === "above") y -= 8;
      else if (valign === "below") y += 14;
      const total = measureSegs(ctx, segs, FAMILY);
      let x =
        align === "right"
          ? dx - total
          : align === "center"
            ? dx - total / 2
            : dx;
      x = Math.max(6, Math.min(x, w - 6 - total)); // keep inside the preview
      y = Math.max(6 + 11, Math.min(y, h - 6 - 3));
      ctx.fillStyle = `rgba(${CAD.bgRgb},0.95)`;
      ctx.fillRect(x - 2, y - 14 + 4, total + 4, 14);
      paintSegs(ctx, segs, FAMILY, x, y, G);
    });
  };

  const dimH = (
    x1: number,
    x2: number,
    y: number,
    sym: string,
    value: number,
    sub: string | undefined,
    outer: boolean,
    valign: "above" | "below",
  ): void => {
    penSet();
    line(x1, y, x2, y);
    line(x1, y - 5, x1, y + 5);
    line(x2, y - 5, x2, y + 5);
    const L = px(9),
      H = px(3);
    if (outer) {
      line(x1 - 12, y, x1, y);
      line(x2 + 12, y, x2, y);
      tri(x1, y, x1 - L, y - H, x1 - L, y + H);
      tri(x2, y, x2 + L, y - H, x2 + L, y + H);
    } else {
      tri(x1, y, x1 + L, y - H, x1 + L, y + H);
      tri(x2, y, x2 - L, y - H, x2 - L, y + H);
    }
    const [dx, dy] = toDev((x1 + x2) / 2, y);
    labelAt(dx, dy, sym, fmt(value), sub, "center", valign);
  };

  const dimV = (
    y1: number,
    y2: number,
    x: number,
    sym: string,
    value: number,
    sub: string | undefined,
    outer: boolean,
    labelRight: boolean,
  ): void => {
    penSet();
    line(x, y1, x, y2);
    line(x - 5, y1, x + 5, y1);
    line(x - 5, y2, x + 5, y2);
    const L = px(9),
      H = px(3);
    if (outer) {
      line(x, y1 - 12, x, y1);
      line(x, y2 + 12, x, y2);
      tri(x, y1, x - H, y1 - L, x + H, y1 - L);
      tri(x, y2, x - H, y2 + L, x + H, y2 + L);
    } else {
      tri(x, y1, x - H, y1 + L, x + H, y1 + L);
      tri(x, y2, x - H, y2 - L, x + H, y2 - L);
    }
    const [dx, dy] = toDev(labelRight ? x + 8 : x - 8, (y1 + y2) / 2);
    labelAt(
      dx,
      dy,
      sym,
      fmt(value),
      sub,
      labelRight ? "left" : "right",
      "none",
    );
  };

  const offset = Math.max(6, Math.min(14, maxDim * 0.12));
  const xl = minX;
  const xr = info.singleSpan ? (minX + maxX) / 2 : maxX; // single span: W covers one leg only
  // y grows upwards: minY is the bottom edge, maxY the top edge
  if (info.singleSpan)
    dimH(xl, xr, maxY + offset, "W", info.w, undefined, false, "above");
  else dimH(xl, xr, minY - offset, "W", info.w, undefined, false, "below");
  dimV(minY, maxY, xl - offset, "H", info.h, undefined, false, false);
  if (m.t > 0) {
    if (info.singleSpan)
      dimH(0, m.t, minY - offset, "t", m.t, undefined, true, "below");
    else dimH(xl, xl + m.t, maxY + offset, "t", m.t, undefined, true, "above");
  }

  ctx.restore();
  labels.forEach((draw) => draw());
}
