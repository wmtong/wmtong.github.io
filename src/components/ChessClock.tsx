"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { sound } from "@/lib/sound";

interface ChessClockProps {
  onFlagFall: () => void;
}

function fmt(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ChessClock({ onFlagFall }: ChessClockProps) {
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<"w" | "b">("w");
  const [time, setTime] = useState({ w: 300, b: 300 });

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setTime((prev) => {
        if (prev[active] <= 1) {
          setRunning(false);
          onFlagFall();
          return { ...prev, [active]: 0 };
        }
        return { ...prev, [active]: prev[active] - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, active, onFlagFall]);

  const pressSide = (side: "w" | "b") => {
    sound.playClockClick();
    setActive(side === "w" ? "b" : "w");
    setRunning(true);
  };

  const toggle = () => {
    sound.playClockClick();
    setRunning((r) => !r);
  };

  const reset = () => {
    sound.playClockClick();
    setRunning(false);
    setActive("w");
    setTime({ w: 300, b: 300 });
  };

  return (
    <div
      className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-[#fff0d7]/15 bg-gradient-to-b from-[#2d241e] to-[#1d1713] px-3 py-2 text-[#f4ece0] shadow-[0_14px_28px_-10px_rgba(10,6,3,0.52)]"
      aria-label="Study Session Chess Clock"
    >
      <button
        type="button"
        onClick={() => pressSide("w")}
        className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 transition-all cursor-pointer ${
          running && active === "w"
            ? "border-[#f2be6b]/60 bg-[#f2be6b]/20"
            : "border-[#fffaf0]/10 bg-[#fffaf0]/5 hover:bg-[#fffaf0]/10"
        }`}
        title="Press White clock"
      >
        <span className="font-mono text-[10px] uppercase tracking-wider opacity-70">
          White
        </span>
        <span className="font-mono text-sm font-bold tabular-nums">
          {fmt(time.w)}
        </span>
      </button>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={toggle}
          className="inline-flex items-center gap-1 rounded-lg border border-[#fffaf0]/20 bg-[#fffaf0]/10 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#f4ece0] transition hover:bg-[#fffaf0]/20 cursor-pointer"
          aria-label={running ? "Pause clock" : "Start clock"}
        >
          {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          <span>{running ? "Pause" : "Start"}</span>
        </button>
        {(time.w < 300 || time.b < 300) && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center rounded-lg border border-[#fffaf0]/15 bg-[#fffaf0]/5 p-1.5 text-[#f4ece0]/80 transition hover:bg-[#fffaf0]/15 hover:text-[#f4ece0] cursor-pointer"
            title="Reset clock"
            aria-label="Reset clock"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => pressSide("b")}
        className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 transition-all cursor-pointer ${
          running && active === "b"
            ? "border-[#f2be6b]/60 bg-[#f2be6b]/20"
            : "border-[#fffaf0]/10 bg-[#fffaf0]/5 hover:bg-[#fffaf0]/10"
        }`}
        title="Press Black clock"
      >
        <span className="font-mono text-[10px] uppercase tracking-wider opacity-70">
          Black
        </span>
        <span className="font-mono text-sm font-bold tabular-nums">
          {fmt(time.b)}
        </span>
      </button>
    </div>
  );
}
