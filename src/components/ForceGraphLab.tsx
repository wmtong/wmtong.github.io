"use client";

import { useEffect, useRef, useState } from "react";
import { Shuffle } from "lucide-react";

const LABELS = ["API", "UI", "Cache", "DB", "Auth", "Graph", "Queue", "Logs"];
const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 5],
  [2, 3],
  [0, 6],
  [6, 7],
  [3, 7],
];

interface GraphNode {
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export function ForceGraphLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [repulsion, setRepulsion] = useState(1800);
  const [spring, setSpring] = useState(0.04);

  const paramsRef = useRef({ repulsion: 1800, spring: 0.04 });
  const nodesRef = useRef<GraphNode[]>([]);

  useEffect(() => {
    paramsRef.current = { repulsion, spring };
  }, [repulsion, spring]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    nodesRef.current = LABELS.map((label, i) => ({
      label,
      x: W / 2 + Math.cos((i / LABELS.length) * Math.PI * 2) * 82,
      y: H / 2 + Math.sin((i / LABELS.length) * Math.PI * 2) * 62,
      vx: 0,
      vy: 0,
      r: i === 0 ? 18 : 14,
    }));

    let dragging: GraphNode | null = null;
    let running = true;
    let rafId = 0;

    const getPt = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clientX =
        "touches" in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY =
        "touches" in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * W,
        y: ((clientY - rect.top) / rect.height) * H,
      };
    };

    const onDown = (e: MouseEvent | TouchEvent) => {
      const pt = getPt(e);
      dragging =
        nodesRef.current.find(
          (n) => Math.hypot(n.x - pt.x, n.y - pt.y) <= n.r + 8
        ) || null;
    };

    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!dragging) return;
      if (e.cancelable) e.preventDefault();
      const pt = getPt(e);
      dragging.x = Math.max(24, Math.min(W - 24, pt.x));
      dragging.y = Math.max(24, Math.min(H - 24, pt.y));
      dragging.vx = 0;
      dragging.vy = 0;
    };

    const onUp = () => {
      dragging = null;
    };

    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("touchstart", onDown, { passive: true });
    canvas.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);

    const tick = () => {
      if (!running) return;
      const nodes = nodesRef.current;
      const { repulsion: rep, spring: spr } = paramsRef.current;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = Math.max(64, dx * dx + dy * dy);
          const dist = Math.sqrt(distSq);
          const force = rep / distSq;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          if (a !== dragging) {
            a.vx -= fx;
            a.vy -= fy;
          }
          if (b !== dragging) {
            b.vx += fx;
            b.vy += fy;
          }
        }
      }

      const idealLen = 78;
      for (const [ia, ib] of EDGES) {
        const a = nodes[ia];
        const b = nodes[ib];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const f = (dist - idealLen) * spr;
        const fx = (dx / dist) * f;
        const fy = (dy / dist) * f;
        if (a !== dragging) {
          a.vx += fx;
          a.vy += fy;
        }
        if (b !== dragging) {
          b.vx -= fx;
          b.vy -= fy;
        }
      }

      for (const n of nodes) {
        if (n === dragging) continue;
        n.vx += (W / 2 - n.x) * 0.004;
        n.vy += (H / 2 - n.y) * 0.004;
        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x = Math.max(24, Math.min(W - 24, n.x + n.vx));
        n.y = Math.max(24, Math.min(H - 24, n.y + n.vy));
      }

      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(229, 198, 87, 0.34)";
      ctx.lineWidth = 1.6;
      for (const [ia, ib] of EDGES) {
        ctx.beginPath();
        ctx.moveTo(nodes[ia].x, nodes[ia].y);
        ctx.lineTo(nodes[ib].x, nodes[ib].y);
        ctx.stroke();
      }

      nodes.forEach((n, idx) => {
        ctx.fillStyle =
          idx === 0 ? "#be3a2b" : n === dragging ? "#e5c657" : "#2f5d40";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(250, 246, 238, 0.55)";
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.fillStyle = n === dragging ? "#1f1914" : "#faf6ee";
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(n.label, n.x, n.y);
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("touchstart", onDown);
      canvas.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, []);

  const scatter = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    nodesRef.current.forEach((n) => {
      n.x = 70 + Math.random() * (canvas.width - 140);
      n.y = 40 + Math.random() * (canvas.height - 80);
      n.vx = (Math.random() - 0.5) * 4;
      n.vy = (Math.random() - 0.5) * 4;
    });
  };

  return (
    <div className="my-5 rounded-xl border border-[#1f1914]/20 bg-[#1a211d] p-3.5 text-[#e8efe9]">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <span className="tracking-wide text-[#c4d4c6]">
          INTERACTIVE LAB · Drag nodes &amp; tune forces
        </span>
        <button
          type="button"
          onClick={scatter}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] text-[#f5efe3] transition hover:bg-white/20 cursor-pointer"
        >
          <Shuffle className="h-3 w-3" /> Scatter Nodes
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={560}
        height={230}
        className="block aspect-[560/230] w-full cursor-grab touch-none rounded-lg bg-[#121714] active:cursor-grabbing"
      />

      <div className="mt-3 grid grid-cols-1 items-center gap-3 font-mono text-[11px] sm:grid-cols-[1fr_1fr_auto]">
        <label className="flex flex-col gap-1 text-[#c4d4c6]">
          <span className="whitespace-nowrap">
            Repulsion (<strong className="text-[#f5efe3]">{repulsion}</strong>)
          </span>
          <input
            type="range"
            min={400}
            max={4200}
            step={100}
            value={repulsion}
            onChange={(e) => setRepulsion(Number(e.target.value))}
            className="accent-[#e5c657]"
          />
        </label>

        <label className="flex flex-col gap-1 text-[#c4d4c6]">
          <span className="whitespace-nowrap">
            Link Spring (
            <strong className="text-[#f5efe3]">{spring.toFixed(2)}</strong>)
          </span>
          <input
            type="range"
            min={0.01}
            max={0.12}
            step={0.01}
            value={spring}
            onChange={(e) => setSpring(Number(e.target.value))}
            className="accent-[#e5c657]"
          />
        </label>

        <span className="text-[#9eb5a1]">Equilibrium</span>
      </div>
    </div>
  );
}
