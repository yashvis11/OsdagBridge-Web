/**
 * PreviewCanvas.tsx
 *
 * Small fixed-height canvas used by the Additional Inputs section previews. It sizes itself
 * to the width of its box at the screen's pixel ratio, applies the current theme colours and
 * calls the draw function. No zoom or scrolling (the desktop section previews have none).
 */
import { useEffect, useRef, useState } from "react";
import { useBridgeStore } from "../../store/useBridgeStore";
import { setCadTheme } from "../../cad/style";

interface Props {
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; // must be stable (useCallback)
  height?: number;
}

export default function PreviewCanvas({ draw, height = 260 }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const darkMode = useBridgeStore((s) => s.darkMode);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const d = window.devicePixelRatio || 1;
      const w = Math.floor(el.getBoundingClientRect().width * d) / d; // whole device pixels
      setWidth((prev) => (prev === w ? prev : w));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current,
      box = boxRef.current;
    if (!canvas || !box || width === 0) return;
    const dpr = window.devicePixelRatio || 1;
    const bufW = Math.max(1, Math.round(width * dpr)),
      bufH = Math.max(1, Math.round(height * dpr));
    const cssW = bufW / dpr,
      cssH = bufH / dpr;
    canvas.width = bufW;
    canvas.height = bufH;
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(bufW / cssW, 0, 0, bufH / cssH, 0, 0);
    const cs = getComputedStyle(box);
    setCadTheme(darkMode, cs.backgroundColor, cs.color); // same theme handling as the main CAD
    draw(ctx, cssW, cssH);
  }, [draw, width, height, darkMode]);

  return (
    <div
      ref={boxRef}
      style={{
        width: "100%",
        background: "var(--bg-surface)",
        color: "var(--text-main)",
      }}
    >
      <canvas ref={canvasRef} style={{ display: "block" }} />
    </div>
  );
}
