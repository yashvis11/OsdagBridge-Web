/**
 * girderSide.ts
 *
 * Side view of one girder split into members (G5M1, G5M2, ...). Port of GirderCadView._paint_side
 * in cad_preview_widget.py. The selected member gets a green wash and border.
 */
import { CAD } from "../style";

type Ctx = CanvasRenderingContext2D;
const FAMILY = "Arial, sans-serif";
const FLANGE = "#c9c9c9",
  WEB = "#dcdcdc",
  PARTITION = "#888888",
  PANEL_BORDER = "#d0d0d0";

export interface Segment {
  id: string;
  start: number;
  end: number;
} // metres along the span
export interface SideModel {
  segments: { id: string; length: number }[];
  selectedId: string;
}

export function buildSide(segments: Segment[], selectedId: string): SideModel {
  const cleaned: { id: string; length: number }[] = [];
  for (const s of segments ?? []) {
    const length = Math.max(0, Number(s.end) - Number(s.start));
    if (length > 0) cleaned.push({ id: String(s.id ?? ""), length }); // zero-length members are skipped, as on the desktop
  }
  return { segments: cleaned, selectedId: (selectedId ?? "").trim() };
}

const fmtLen = (v: number): string =>
  v.toFixed(3).replace(/0+$/, "").replace(/\.$/, "") || "0";

function elide(ctx: Ctx, text: string, maxW: number): string {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > maxW)
    t = t.slice(0, -1);
  return t + "…";
}

export function drawSide(ctx: Ctx, m: SideModel, w: number, h: number): void {
  // desktop: the drawing area is the widget rect adjusted by (10, 24, -10, -18)
  const rx = 10,
    ry = 24,
    rw = w - 20,
    rh = h - 42;
  if (rw <= 0 || rh <= 0) return;

  const line = (x1: number, y1: number, x2: number, y2: number): void => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  ctx.save();
  ctx.fillStyle = `rgb(${CAD.bgRgb})`;
  ctx.strokeStyle = PANEL_BORDER;
  ctx.lineWidth = 1;
  ctx.fillRect(rx, ry, rw, rh);
  ctx.strokeRect(rx, ry, rw, rh);

  if (!m.segments.length) {
    ctx.fillStyle = CAD.ink;
    ctx.font = `13px ${FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("No member segments", rx + rw / 2, ry + rh / 2);
    ctx.restore();
    return;
  }

  const total = m.segments.reduce((sum, s) => sum + s.length, 0);
  const ft = Math.max(10, Math.min(15, rh * 0.24)); // flange thickness 15, limited to 24 % of the height
  const wt = ry + ft,
    wb = ry + rh - ft; // web top and web bottom

  let x = rx;
  const partitions: number[] = [];
  m.segments.forEach((seg, idx) => {
    const last = idx === m.segments.length - 1;
    const sw = last ? Math.max(1, rx + rw - x) : (rw * seg.length) / total; // the last member takes the remainder

    ctx.fillStyle = FLANGE;
    ctx.fillRect(x, ry, sw, ft);
    ctx.fillStyle = WEB;
    ctx.fillRect(x, wt, sw, Math.max(2, wb - wt));
    ctx.fillStyle = FLANGE;
    ctx.fillRect(x, wb, sw, ft);
    ctx.strokeStyle = CAD.ink;
    ctx.lineWidth = 1;
    line(x, ry + ft, x + sw, ry + ft);
    line(x, wb, x + sw, wb);

    if (m.selectedId && seg.id === m.selectedId) {
      ctx.fillStyle = "rgba(144,175,19,0.165)";
      ctx.fillRect(x + 2, ry + 2, sw - 4, rh - 4);
      ctx.strokeStyle = "#6f850f";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1.5, ry + 1.5, sw - 3, rh - 3);
    }

    const textW = sw - 12;
    if (textW > 18) {
      ctx.font = `12px ${FAMILY}`;
      ctx.fillStyle = CAD.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        elide(ctx, `${seg.id} (${fmtLen(seg.length)} m)`, textW),
        x + sw / 2,
        ry + rh / 2,
      );
    }

    if (!last) partitions.push(x + sw);
    x += sw;
  });

  ctx.strokeStyle = CAD.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(rx, ry, rw, rh);
  line(rx, wt, rx + rw, wt);
  line(rx, wb, rx + rw, wb);
  ctx.strokeStyle = PARTITION;
  for (const px of partitions) line(px, ry, px, ry + rh);
  ctx.restore();
}
