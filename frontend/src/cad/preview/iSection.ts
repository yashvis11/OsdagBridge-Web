/**
 * iSection.ts
 *
 * Welded or rolled I-section with dimension labels (tfw, tft, bfw, bft, d, wt).
 * Port of RolledSectionPreview in rolled_section_preview.py. Sizes are in millimetres.
 */
import { CAD } from "../style";
import {
  PV,
  arrowHead,
  drawPlaceholder,
  drawSegLabel,
  fmtMm,
  roundedPolygon,
  symbolSegs,
} from "./previewDraw";

type Ctx = CanvasRenderingContext2D;
const FAMILY = "'Ubuntu Sans', Arial, sans-serif"; // desktop OSDAG_FONT_FAMILY
const SIZE = 12; // 9 pt

export interface ISectionModel {
  depth: number;
  topW: number;
  botW: number;
  webT: number;
  topT: number;
  botT: number;
  welded: boolean;
  rootRadius: number;
  toeRadius: number; // mm, rolled sections only
  caption: string;
}

const safe = (v: unknown): number => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0; // "All", "" and objects count as missing
};

// Same fallbacks as RolledSectionPreview.update_section for welded sections.
export function buildISection(
  p: Record<string, unknown>,
  welded: boolean,
  caption = "",
): ISectionModel | null {
  const depth = safe(p.depth),
    topW = safe(p.topFlangeWidth);
  if (!depth || !topW) return null;
  const topT = safe(p.topFlangeThickness) || Math.max(10, depth * 0.03);
  return {
    depth,
    topW,
    botW: safe(p.bottomFlangeWidth) || topW,
    webT: safe(p.webThickness) || Math.max(8, depth * 0.02),
    topT,
    botT: safe(p.bottomFlangeThickness) || topT,
    welded,
    rootRadius: safe(p.rootRadius),
    toeRadius: safe(p.toeRadius),
    caption,
  };
}

interface R {
  x: number;
  y: number;
  w: number;
  h: number;
}
const snap = (v: number): number => Math.round(v * 2) / 2;

export function drawISection(
  ctx: Ctx,
  m: ISectionModel | null,
  w: number,
  h: number,
): void {
  if (!m) {
    drawPlaceholder(ctx, w, h, "Select a section to preview", FAMILY);
    return;
  }

  const GAP = 12;
  // layout: same margins as the desktop (outer 16, annotation 52 / 74 / 36 / 44)
  const ux = 16 + 20,
    uy = 16,
    uw = w - ux - 16,
    uh = h - uy - 16;
  const bx = ux + 52,
    by = uy + 36;
  const bw = Math.max(20, uw - 52 - 74),
    bh = Math.max(20, uh - 36 - 44);
  const scale = Math.min(bw / Math.max(m.topW, m.botW), bh / m.depth) * 0.92;

  const beamH = m.depth * scale;
  const topH = Math.min(m.topT * scale, beamH * 0.4);
  const botH = Math.min(m.botT * scale, beamH * 0.4);
  const webH = Math.max(beamH - topH - botH, scale * 2);
  const cx = bx + bw / 2;
  const topY = by + bh / 2 - (topH + webH + botH) / 2;

  const top: R = {
    x: cx - (m.topW * scale) / 2,
    y: topY,
    w: m.topW * scale,
    h: topH,
  };
  const web: R = {
    x: cx - (m.webT * scale) / 2,
    y: top.y + top.h,
    w: Math.max(1, m.webT * scale),
    h: webH,
  };
  const bot: R = {
    x: cx - (m.botW * scale) / 2,
    y: web.y + web.h,
    w: m.botW * scale,
    h: botH,
  };

  // corner radii (rolled only; welded sections keep sharp corners)
  const root = (fl: R): number => {
    if (m.welded) return 0;
    const maxR = Math.max(0, Math.min((fl.w - web.w) / 2, web.h / 2));
    return maxR ? snap(Math.min(Math.max(m.rootRadius * scale, 8), maxR)) : 0;
  };
  const toe = (fl: R): number => {
    if (m.welded) return 0;
    const maxR = Math.max(0, Math.min(fl.w / 2, fl.h));
    return maxR ? snap(Math.min(Math.max(m.toeRadius * scale, 4), maxR)) : 0;
  };
  const tRoot = root(top),
    bRoot = root(bot),
    tToe = toe(top),
    bToe = toe(bot);

  const wl = web.x,
    wr = web.x + web.w;
  const pts: [number, number][] = [
    [top.x, top.y],
    [top.x + top.w, top.y],
    [top.x + top.w, top.y + top.h],
    [wr, top.y + top.h],
    [wr, bot.y],
    [bot.x + bot.w, bot.y],
    [bot.x + bot.w, bot.y + bot.h],
    [bot.x, bot.y + bot.h],
    [bot.x, bot.y],
    [wl, bot.y],
    [wl, top.y + top.h],
    [top.x, top.y + top.h],
  ];
  const radii = [
    0,
    0,
    tToe,
    tRoot,
    bRoot,
    bToe,
    0,
    0,
    bToe,
    bRoot,
    tRoot,
    tToe,
  ];

  ctx.save();
  ctx.strokeStyle = CAD.ink;
  ctx.lineWidth = 3;
  ctx.lineJoin = "miter";
  ctx.fillStyle = `rgb(${CAD.bgRgb})`;
  roundedPolygon(ctx, pts, radii);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // fillet welds at the web/flange junctions (welded sections only)
  if (m.welded) {
    const hLeg = Math.max(4, Math.min(web.w * 0.8, 24));
    const tLeg = Math.max(4, Math.min(top.h * 0.9, 22));
    const bLeg = Math.max(4, Math.min(bot.h * 0.9, 22));
    const fillet = (
      px: number,
      py: number,
      sx: number,
      sy: number,
      vLeg: number,
    ): void => {
      const lx = hLeg * sx,
        ly = vLeg * sy;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + lx, py);
      ctx.quadraticCurveTo(px + lx * 0.55, py + ly * 0.55, px, py + ly);
      ctx.closePath();
      ctx.fillStyle = CAD.ink;
      ctx.strokeStyle = CAD.ink;
      ctx.lineWidth = 0.9;
      ctx.fill();
      ctx.stroke();
    };
    for (const sx of [-1, 1]) {
      const x = sx < 0 ? web.x : web.x + web.w;
      fillet(x, top.y + top.h, sx, 1, tLeg);
      fillet(x, bot.y, sx, -1, bLeg);
    }
  }

  // ---- dimensions (green, 1.6 px) ----
  const G = PV.green;
  const pen = (): void => {
    ctx.strokeStyle = G;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "butt";
    ctx.setLineDash([]);
  };
  const line = (x1: number, y1: number, x2: number, y2: number): void => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const dimLine = (x1: number, y1: number, x2: number, y2: number): void => {
    line(x1, y1, x2, y2);
    arrowHead(ctx, x1, y1, x2 - x1, y2 - y1, G);
    arrowHead(ctx, x2, y2, x1 - x2, y1 - y2, G);
  };
  const label = (
    sym: string,
    v: number,
    x: number,
    y: number,
    ha: "left" | "center" | "right",
    va: "top" | "middle" | "bottom",
  ): void => {
    const segs = [
      ...symbolSegs(sym, SIZE),
      { text: ` = ${fmtMm(v)} mm`, size: SIZE, dy: 0 },
    ];
    drawSegLabel(ctx, segs, FAMILY, x, y, ha, va, G);
  };
  // small vertical thickness dimension left of a flange, arrows outside the extension lines
  const vThick = (
    edgeX: number,
    y1: number,
    y2: number,
    sym: string,
    v: number,
  ): void => {
    const ax = snap(edgeX),
      dx = snap(ax - GAP * 0.9),
      t = snap(y1),
      b = snap(y2);
    line(ax, t, dx, t);
    line(ax, b, dx, b);
    line(dx, t, dx, b);
    arrowHead(ctx, dx, t, 0, -1, G);
    arrowHead(ctx, dx, b, 0, 1, G);
    label(sym, v, dx - GAP * 0.4, (t + b) / 2, "right", "middle");
  };

  pen();
  // tfw: top flange width, above the section
  const wy = snap(top.y - GAP),
    wxl = snap(top.x),
    wxr = snap(top.x + top.w);
  line(wxl, top.y, wxl, wy);
  line(wxr, top.y, wxr, wy);
  dimLine(wxl, wy, wxr, wy);
  label("tfw", m.topW, top.x + top.w / 2, wy - 6, "center", "bottom");

  vThick(top.x, top.y, top.y + top.h, "tft", m.topT);

  // bfw: bottom flange width, below the section
  const by2 = snap(bot.y + bot.h + GAP),
    bxl = snap(bot.x),
    bxr = snap(bot.x + bot.w);
  line(bxl, bot.y + bot.h, bxl, by2);
  line(bxr, bot.y + bot.h, bxr, by2);
  dimLine(bxl, by2, bxr, by2);
  label("bfw", m.botW, bot.x + bot.w / 2, by2 + 6, "center", "top");

  vThick(bot.x, bot.y, bot.y + bot.h, "bft", m.botT);

  // d: total depth, right of the section
  const ax = snap(bot.x + bot.w),
    dx = snap(ax + GAP);
  const dTop = snap(top.y),
    dBot = snap(bot.y + bot.h);
  line(ax, dTop, dx, dTop);
  line(ax, dBot, dx, dBot);
  dimLine(dx, dTop, dx, dBot);
  label("d", m.depth, dx + 10, (top.y + bot.y + bot.h) / 2, "left", "middle");

  // wt: web thickness, arrows outside the web
  const my = snap(web.y + web.h / 2),
    lx = snap(web.x),
    rx = snap(web.x + web.w);
  line(lx, my, rx, my);
  arrowHead(ctx, lx, my, -1, 0, G);
  arrowHead(ctx, rx, my, 1, 0, G);
  label("wt", m.webT, lx - GAP * 0.6, my, "right", "middle");

  if (m.caption) {
    ctx.save();
    ctx.fillStyle = CAD.ink;
    ctx.font = `bold ${SIZE}px ${FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(m.caption, w / 2, h - 7);
    ctx.restore();
  }
}
