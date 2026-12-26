/**
 * previewDraw.ts
 *
 * Shared pieces for the Additional Inputs section previews: text with subscripts,
 * arrow heads, rounded polygons and the empty-state placeholder.
 * Web counterpart of the drawing helpers in the desktop files
 * rolled_section_preview.py and section_viewer.py.
 */
import { CAD } from "../style";

type Ctx = CanvasRenderingContext2D;

export const PV = {
  green: "#90AF13", // desktop CAD_DIMENSION (= OSDAG_BRAND_GREEN)
  placeholderBorder: "#b7b7b7",
  placeholderText: "#6f6f6f",
} as const;

// One piece of a label: the main symbol, a subscript, or the "= 340 mm" part.
export interface Seg {
  text: string;
  size: number;
  dy: number;
}

export function measureSegs(ctx: Ctx, segs: Seg[], family: string): number {
  let total = 0;
  for (const s of segs) {
    ctx.font = `${s.size}px ${family}`;
    total += ctx.measureText(s.text).width;
  }
  return total;
}

export function paintSegs(
  ctx: Ctx,
  segs: Seg[],
  family: string,
  x: number,
  baseline: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  let cx = x;
  for (const s of segs) {
    ctx.font = `${s.size}px ${family}`;
    ctx.fillText(s.text, cx, baseline + s.dy);
    cx += ctx.measureText(s.text).width;
  }
}

// "tfw" -> "t" + subscript "fw" (as _format_symbol_markup in the desktop)
export function symbolSegs(symbol: string, size: number): Seg[] {
  const s = symbol.toLowerCase().trim();
  if (s.length <= 1) return [{ text: s || symbol, size, dy: 0 }];
  return [
    { text: s[0], size, dy: 0 },
    { text: s.slice(1), size: size * 0.7, dy: size * 0.25 },
  ];
}

// 340 -> "340", 12.5 -> "12.5" (as _format_mm in the desktop)
export const fmtMm = (v: number): string =>
  Math.abs(v - Math.round(v)) < 0.01 ? String(Math.round(v)) : v.toFixed(1);

// Label placed around an anchor point, with the desktop's 6 px / 4 px padding.
export function drawSegLabel(
  ctx: Ctx,
  segs: Seg[],
  family: string,
  x: number,
  y: number,
  ha: "left" | "center" | "right",
  va: "top" | "middle" | "bottom",
  color: string,
  padX = 6,
  padY = 4,
): void {
  const w = measureSegs(ctx, segs, family);
  const size = segs[0].size;
  const h = size * 1.2;
  const left =
    ha === "left" ? x + padX : ha === "right" ? x - padX - w : x - w / 2;
  const top =
    va === "top" ? y + padY : va === "bottom" ? y - padY - h : y - h / 2;
  paintSegs(ctx, segs, family, left, top + size * 0.95, color);
}

// Filled arrow head: the tip is at (tx, ty) and the body extends along (dx, dy).
export function arrowHead(
  ctx: Ctx,
  tx: number,
  ty: number,
  dx: number,
  dy: number,
  color: string,
  size = 9,
): void {
  const len = Math.hypot(dx, dy);
  if (!len) return;
  const ux = dx / len,
    uy = dy / len;
  const nx = -uy,
    ny = ux;
  const L = size * 1.3,
    H = size * 0.25;
  const bx = tx + ux * L,
    by = ty + uy * L;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(bx + nx * H, by + ny * H);
  ctx.lineTo(bx - nx * H, by - ny * H);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// Closed polygon with a radius at each vertex (0 = sharp corner).
export function roundedPolygon(
  ctx: Ctx,
  pts: [number, number][],
  radii: number[],
): void {
  const n = pts.length;
  ctx.beginPath();
  ctx.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const p = pts[i],
      q = pts[(i + 1) % n];
    ctx.arcTo(p[0], p[1], q[0], q[1], radii[i]);
  }
  ctx.closePath();
}

export function drawPlaceholder(
  ctx: Ctx,
  w: number,
  h: number,
  text: string,
  family: string,
): void {
  ctx.save();
  ctx.strokeStyle = PV.placeholderBorder;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4.8, 2.4]); // Qt.DashLine
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.setLineDash([]);
  ctx.fillStyle = PV.placeholderText;
  ctx.font = `13px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2);
  ctx.restore();
}

export const fillColor = (): string => `rgb(${CAD.bgRgb})`;
