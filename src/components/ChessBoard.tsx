"use client";

import { useEffect, useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  FlipVertical2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { BoardArrow } from "@/data/studies";
import { sound } from "@/lib/sound";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

const PIECE_GLYPHS: Record<string, string> = {
  wp: "♙",
  wn: "♘",
  wb: "♗",
  wr: "♖",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  bn: "♞",
  bb: "♝",
  br: "♜",
  bq: "♛",
  bk: "♚",
};

const PIECE_VALUES: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3.1,
  r: 5,
  q: 9,
  k: 0,
};

function sqToRC(sq: string): [number, number] {
  const col = FILES.indexOf(sq[0] as (typeof FILES)[number]);
  const row = 8 - Number(sq[1]);
  return [row, col];
}

function rcToSq(r: number, c: number): Square {
  return `${FILES[c]}${8 - r}` as Square;
}

/**
 * Simple, responsive Study Bot (prefers checkmates, winning captures, and center control).
 */
function pickBotMove(chess: Chess) {
  const moves = chess.moves({ verbose: true });
  if (!moves.length) return null;

  let bestScore = -Infinity;
  let bestMoves = [moves[0]];

  for (const m of moves) {
    let score = Math.random() * 0.35;
    const probe = new Chess(chess.fen());
    probe.move(m);

    if (probe.isCheckmate()) score += 1000;
    else if (probe.inCheck()) score += 1.4;

    if (m.captured) {
      score += (PIECE_VALUES[m.captured] || 1) * 3 - (PIECE_VALUES[m.piece] || 1) * 0.4;
    }
    if (["d4", "d5", "e4", "e5"].includes(m.to)) score += 0.6;
    if (m.promotion) score += 8;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [m];
    } else if (Math.abs(score - bestScore) < 0.08) {
      bestMoves.push(m);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export interface ChessBoardProps {
  fen: string;
  title: string;
  badge: string;
  evalScore: number;
  arrow?: BoardArrow | null;
  tacticMode?: boolean;
  onTacticMove?: (from: string, to: string) => boolean;
  onPrev?: () => void;
  onNext?: () => void;
  flipped: boolean;
  onToggleFlip: () => void;
  freePlay: boolean;
  onToggleFreePlay: () => void;
  onToast: (msg: string, glyph?: string) => void;
}

export function ChessBoard({
  fen,
  title,
  badge,
  evalScore,
  arrow,
  tacticMode = false,
  onTacticMove,
  onPrev,
  onNext,
  flipped,
  onToggleFlip,
  freePlay,
  onToggleFreePlay,
  onToast,
}: ChessBoardProps) {
  const [liveFen, setLiveFen] = useState(fen);
  const [selected, setSelected] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null
  );
  const [vsBot, setVsBot] = useState(false);

  // Sync board whenever external study/opening/tactic FEN changes
  useEffect(() => {
    setLiveFen(fen);
    setSelected(null);
    setLastMove(null);
  }, [fen]);

  const chess = useMemo(() => {
    const c = new Chess();
    try {
      c.load(liveFen);
    } catch {
      c.reset();
    }
    return c;
  }, [liveFen]);

  const legalTargets = useMemo(() => {
    if (!selected) return new Set<string>();
    const moves = chess.moves({ square: selected, verbose: true });
    return new Set(moves.map((m) => m.to));
  }, [chess, selected]);

  // Bot reply in Free Play + Bot mode
  useEffect(() => {
    if (!freePlay || !vsBot || chess.turn() !== "b" || chess.isGameOver()) {
      return;
    }
    const timer = window.setTimeout(() => {
      const next = new Chess(chess.fen());
      const reply = pickBotMove(next);
      if (!reply) return;
      next.move(reply);
      setLiveFen(next.fen());
      setLastMove({ from: reply.from, to: reply.to });
      if (reply.captured) sound.playCapture();
      else sound.playMove();
      if (next.isCheckmate()) {
        onToast("Checkmate by the Study Bot! Hit Reset to rematch.", "♚");
      }
    }, 360);
    return () => window.clearTimeout(timer);
  }, [chess, freePlay, vsBot, onToast]);

  const handleSquareClick = (sq: Square) => {
    // If clicking a piece outside tactic/freePlay, smoothly enter Free Analysis
    const clicked = chess.get(sq);

    if (selected && legalTargets.has(sq)) {
      if (tacticMode && !freePlay && onTacticMove) {
        const accepted = onTacticMove(selected, sq);
        if (accepted) {
          const next = new Chess(chess.fen());
          next.move({ from: selected, to: sq, promotion: "q" });
          setLiveFen(next.fen());
          setLastMove({ from: selected, to: sq });
          sound.playSolved();
        } else {
          sound.playMove();
        }
        setSelected(null);
        return;
      }

      const next = new Chess(chess.fen());
      const moveRes = next.move({ from: selected, to: sq, promotion: "q" });
      if (moveRes) {
        setLiveFen(next.fen());
        setLastMove({ from: selected, to: sq });
        setSelected(null);
        if (moveRes.captured) sound.playCapture();
        else sound.playMove();
        if (next.isCheckmate()) {
          onToast("Checkmate on the Study Board!", "♔");
        } else if (next.isStalemate()) {
          onToast("Stalemate — drawn position.", "½");
        }
        return;
      }
    }

    if (clicked && clicked.color === chess.turn()) {
      if (!tacticMode && !freePlay) {
        onToggleFreePlay();
      }
      setSelected(sq);
    } else {
      setSelected(null);
    }
  };

  const resetPosition = () => {
    setLiveFen(fen);
    setSelected(null);
    setLastMove(null);
    sound.playMove();
    onToast("Board position reset.", "↺");
  };

  // Eval Bar computation
  const { evalPct, evalLabel, whiteAhead } = useMemo(() => {
    if (evalScore >= 50) {
      return { evalPct: 96, evalLabel: "#1", whiteAhead: true };
    }
    if (evalScore <= -50) {
      return { evalPct: 4, evalLabel: "-#1", whiteAhead: false };
    }
    const clamped = Math.max(-8, Math.min(8, evalScore));
    const pct = 50 + (clamped / 8) * 44;
    const label = evalScore > 0 ? `+${evalScore.toFixed(1)}` : evalScore.toFixed(1);
    return { evalPct: pct, evalLabel: label, whiteAhead: evalScore >= 0 };
  }, [evalScore]);

  // Arrow geometry in 0..100 SVG coordinate space
  const arrowCoords = useMemo(() => {
    if (!arrow || lastMove) return null;
    const center = (sq: string) => {
      const [r, c] = sqToRC(sq);
      const vr = flipped ? 7 - r : r;
      const vc = flipped ? 7 - c : c;
      return { x: vc * 12.5 + 6.25, y: vr * 12.5 + 6.25 };
    };
    const start = center(arrow.from);
    const end = center(arrow.to);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const len = Math.hypot(dx, dy) || 1;
    return {
      x1: start.x,
      y1: start.y,
      x2: end.x - (dx / len) * 2.6,
      y2: end.y - (dy / len) * 2.6,
    };
  }, [arrow, flipped, lastMove]);

  const boardGrid = chess.board();
  const statusBadge = chess.isCheckmate()
    ? "Checkmate"
    : chess.inCheck()
    ? "Check!"
    : freePlay
    ? vsBot
      ? "Vs. Study Bot"
      : "Free Analysis"
    : badge;

  return (
    <div className="flex flex-col gap-3">
      {/* Wooden Frame + Animated Eval Bar + 8x8 Board */}
      <div
        className="grid grid-cols-[24px_1fr] items-stretch gap-2.5 rounded-[14px] border border-[#fff0d7]/20 p-3 shadow-[0_24px_48px_-14px_rgba(10,6,3,0.62),inset_0_1px_0_rgba(255,242,220,0.22)]"
        style={{
          background:
            "linear-gradient(145deg, var(--board-frame-top) 0%, var(--board-frame-bot) 100%)",
        }}
      >
        {/* Animated Evaluation Bar */}
        <div
          className="relative flex flex-col justify-end overflow-hidden rounded-[5px] border border-white/15 bg-[#231d19]"
          aria-label={`Position evaluation ${evalLabel}`}
        >
          {!whiteAhead && (
            <span className="pointer-events-none absolute top-1.5 left-1/2 z-10 -translate-x-1/2 font-mono text-[8.5px] font-bold tracking-tight text-[#f5efe3]">
              {evalLabel}
            </span>
          )}
          <motion.div
            className="w-full bg-gradient-to-b from-[#faf5ea] to-[#e7dcc8]"
            animate={{ height: `${evalPct}%` }}
            transition={{ type: "spring", stiffness: 130, damping: 20 }}
          />
          {whiteAhead && (
            <span className="pointer-events-none absolute bottom-1.5 left-1/2 z-10 -translate-x-1/2 font-mono text-[8.5px] font-bold tracking-tight text-[#231d19]">
              {evalLabel}
            </span>
          )}
        </div>

        {/* Strict 8x8 Grid + SVG Teaching Arrow Layer */}
        <div
          className="relative aspect-square w-full overflow-hidden rounded-[4px] border-2"
          style={{ borderColor: "var(--board-border)" }}
        >
          <div className="grid h-full w-full grid-cols-8 grid-rows-8">
            {Array.from({ length: 64 }).map((_, idx) => {
              const vr = Math.floor(idx / 8);
              const vc = idx % 8;
              const r = flipped ? 7 - vr : vr;
              const c = flipped ? 7 - vc : vc;
              const sq = rcToSq(r, c);
              const piece = boardGrid[r][c];
              const isLight = (r + c) % 2 === 0;
              const isSelected = selected === sq;
              const isLast =
                lastMove !== null &&
                (lastMove.from === sq || lastMove.to === sq);
              const isLegal = legalTargets.has(sq);

              return (
                <button
                  key={sq}
                  type="button"
                  onClick={() => handleSquareClick(sq)}
                  aria-label={`Square ${sq}`}
                  className="relative m-0 flex h-full w-full min-h-0 min-w-0 cursor-pointer items-center justify-center border-0 p-0 outline-none select-none transition-colors duration-100"
                  style={{
                    backgroundColor: isSelected
                      ? "#e5c657"
                      : isLight
                      ? "var(--sq-light)"
                      : "var(--sq-dark)",
                    boxShadow: isLast
                      ? "inset 0 0 0 3px rgba(190, 58, 43, 0.58)"
                      : undefined,
                  }}
                >
                  {vc === 0 && (
                    <span
                      className="pointer-events-none absolute top-0.5 left-1 font-mono text-[9px] font-semibold opacity-65"
                      style={{ color: isLight ? "#5b4430" : "#f6ead6" }}
                    >
                      {8 - r}
                    </span>
                  )}
                  {vr === 7 && (
                    <span
                      className="pointer-events-none absolute right-1 bottom-0.5 font-mono text-[9px] font-semibold opacity-65"
                      style={{ color: isLight ? "#5b4430" : "#f6ead6" }}
                    >
                      {FILES[c]}
                    </span>
                  )}

                  {isLegal && !piece && (
                    <span className="pointer-events-none absolute z-10 h-[24%] w-[24%] rounded-full bg-[#1f1914]/30" />
                  )}
                  {isLegal && piece && (
                    <span className="pointer-events-none absolute z-10 h-[84%] w-[84%] rounded-full border-[3px] border-[#be3a2b]/65" />
                  )}

                  {piece && (
                    <motion.span
                      key={`${sq}-${piece.color}${piece.type}`}
                      initial={{ scale: 0.85, opacity: 0.7 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 420, damping: 24 }}
                      className={`relative z-20 text-[clamp(22px,3.2vw,37px)] leading-none ${
                        piece.color === "w" ? "piece-white" : "piece-black"
                      }`}
                    >
                      {PIECE_GLYPHS[`${piece.color}${piece.type}`]}
                    </motion.span>
                  )}
                </button>
              );
            })}
          </div>

          {/* SVG Teaching Arrow Overlay */}
          {arrowCoords && (
            <svg
              className="pointer-events-none absolute inset-0 z-30 h-full w-full"
              viewBox="0 0 100 100"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id="study-arrowhead"
                  markerWidth="4"
                  markerHeight="4"
                  refX="2.2"
                  refY="2"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 4 2, 0 4"
                    fill="rgba(190, 58, 43, 0.86)"
                  />
                </marker>
              </defs>
              <motion.line
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                x1={arrowCoords.x1}
                y1={arrowCoords.y1}
                x2={arrowCoords.x2}
                y2={arrowCoords.y2}
                stroke="rgba(190, 58, 43, 0.86)"
                strokeWidth="2.1"
                strokeLinecap="round"
                markerEnd="url(#study-arrowhead)"
              />
            </svg>
          )}
        </div>
      </div>

      {/* Caption & Board Controls */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-[#1f1914]/15 bg-[#f5efe3]/95 px-3.5 py-2.5 shadow-[0_12px_24px_-10px_rgba(10,6,3,0.42)]">
        <div className="flex items-center justify-between gap-2">
          <span className="font-serif text-[14.5px] font-semibold text-[#1f1914] truncate">
            {title}
          </span>
          <span className="shrink-0 rounded-full bg-[#2c553b]/12 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#2c553b]">
            {statusBadge}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1 rounded-lg border border-[#1f1914]/20 bg-[#fbf8f1] px-2.5 py-1 font-mono text-[11px] text-[#1f1914] transition hover:bg-[#1f1914] hover:text-[#f5efe3] cursor-pointer"
              title="Previous move (Left Arrow)"
            >
              <ArrowLeft className="h-3 w-3" /> Prev
            </button>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1 rounded-lg border border-[#1f1914]/20 bg-[#fbf8f1] px-2.5 py-1 font-mono text-[11px] text-[#1f1914] transition hover:bg-[#1f1914] hover:text-[#f5efe3] cursor-pointer"
              title="Next move (Right Arrow)"
            >
              Next <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleFlip}
              className="inline-flex items-center gap-1 rounded-lg border border-[#1f1914]/20 bg-[#fbf8f1] px-2 py-1 font-mono text-[11px] text-[#1f1914] transition hover:bg-[#1f1914] hover:text-[#f5efe3] cursor-pointer"
              title="Flip Board (F)"
            >
              <FlipVertical2 className="h-3 w-3" /> Flip
            </button>
            <button
              type="button"
              onClick={onToggleFreePlay}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[11px] transition cursor-pointer ${
                freePlay
                  ? "border-[#be3a2b] bg-[#be3a2b] text-[#fff8f0]"
                  : "border-[#1f1914]/20 bg-[#fbf8f1] text-[#1f1914] hover:bg-[#1f1914] hover:text-[#f5efe3]"
              }`}
              title="Move any legal piece freely"
            >
              <Sparkles className="h-3 w-3" /> Free
            </button>
            {freePlay && (
              <button
                type="button"
                onClick={() => {
                  const next = !vsBot;
                  setVsBot(next);
                  onToast(
                    next
                      ? "Study Bot enabled — make a White move!"
                      : "Study Bot paused.",
                    "♞"
                  );
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[11px] transition cursor-pointer ${
                  vsBot
                    ? "border-[#2c553b] bg-[#2c553b] text-[#f5efe3]"
                    : "border-[#1f1914]/20 bg-[#fbf8f1] text-[#1f1914] hover:bg-[#1f1914] hover:text-[#f5efe3]"
                }`}
                title="Play against local Study Bot"
              >
                <Bot className="h-3 w-3" /> Bot
              </button>
            )}
            <button
              type="button"
              onClick={resetPosition}
              className="inline-flex items-center justify-center rounded-lg border border-[#1f1914]/20 bg-[#fbf8f1] p-1.5 text-[#1f1914] transition hover:bg-[#1f1914] hover:text-[#f5efe3] cursor-pointer"
              title="Reset Position"
              aria-label="Reset Position"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
