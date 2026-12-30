"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Command,
  Lightbulb,
  Moon,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  GAMES_AND_WORK,
  PROFILE,
  STUDIES,
  TACTICS,
  type AnnotationGlyph,
  type BoardArrow,
  type StudyCategory,
} from "@/data/studies";
import { sound } from "@/lib/sound";
import { ChessBoard } from "./ChessBoard";
import { ChessClock } from "./ChessClock";
import { CommandPalette, type PaletteAction } from "./CommandPalette";
import { ForceGraphLab } from "./ForceGraphLab";

type TabId = "opening" | "studies" | "work" | "tactics";
type BoardTheme = "walnut" | "club" | "slate";

const TABS: { id: TabId; num: string; label: string }[] = [
  { id: "opening", num: "01", label: "Opening" },
  { id: "studies", num: "02", label: "Studies & Notes" },
  { id: "work", num: "03", label: "Games & Work" },
  { id: "tactics", num: "04", label: "Tactics" },
];

const BOARD_THEMES: { id: BoardTheme; label: string; dot: string }[] = [
  { id: "walnut", label: "Walnut", dot: "#9c704a" },
  { id: "club", label: "Club", dot: "#4a7852" },
  { id: "slate", label: "Slate", dot: "#6f7c8a" },
];

const CATEGORIES: ("All" | StudyCategory)[] = [
  "All",
  "Tech",
  "Learning",
  "Chess",
  "Reflections",
];

function glyphBadgeStyle(g: AnnotationGlyph) {
  if (g === "!") return "bg-[#2c553b]/12 text-[#2c553b]";
  if (g === "!?") return "bg-[#b58c44]/16 text-[#8c651d]";
  if (g === "?") return "bg-[#be3a2b]/12 text-[#be3a2b]";
  return "bg-[#1f1914]/8 text-[#54493f]";
}

export function StudyWorkspace() {
  const [tab, setTab] = useState<TabId>("opening");
  const [boardTheme, setBoardTheme] = useState<BoardTheme>("walnut");
  const [lampOn, setLampOn] = useState(false);
  const [quietMode, setQuietMode] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [flipped, setFlipped] = useState(false);
  const [freePlay, setFreePlay] = useState(false);

  // Opening state
  const [openingIdx, setOpeningIdx] = useState(0);

  // Studies state
  const [categoryFilter, setCategoryFilter] = useState<"All" | StudyCategory>(
    "All"
  );
  const [activeStudyId, setActiveStudyId] = useState<string | null>(null);
  const [studyStepIdx, setStudyStepIdx] = useState(0);
  const [recoveredStudyIds, setRecoveredStudyIds] = useState<Set<string>>(
    () => new Set()
  );

  // Tactics state
  const [tacticIdx, setTacticIdx] = useState(0);
  const [tacticHint, setTacticHint] = useState(false);
  const [tacticMsg, setTacticMsg] = useState(TACTICS[0].prompt);
  const [tacticStatus, setTacticStatus] = useState<"" | "solved" | "error">("");
  const [solvedTactics, setSolvedTactics] = useState<Set<string>>(
    () => new Set()
  );

  // Toast state
  const [toast, setToast] = useState<{ msg: string; glyph: string } | null>(
    null
  );

  const showToast = useCallback((msg: string, glyph = "童") => {
    setToast({ msg, glyph });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Hydrate persisted user preferences & solved tactics
  useEffect(() => {
    const savedTheme = localStorage.getItem("study_board_theme") as BoardTheme | null;
    if (savedTheme && ["walnut", "club", "slate"].includes(savedTheme)) {
      setBoardTheme(savedTheme);
    }
    if (localStorage.getItem("study_lamp") === "true") {
      setLampOn(true);
    }
    try {
      const savedSolved = JSON.parse(
        localStorage.getItem("study_solved_tactics") || "[]"
      );
      if (Array.isArray(savedSolved)) {
        setSolvedTactics(new Set(savedSolved));
      }
    } catch {}
  }, []);

  const changeBoardTheme = useCallback((next: BoardTheme) => {
    setBoardTheme(next);
    localStorage.setItem("study_board_theme", next);
    sound.playMove();
  }, []);

  const toggleLamp = useCallback(() => {
    setLampOn((prev) => {
      const next = !prev;
      localStorage.setItem("study_lamp", String(next));
      showToast(
        next ? "Evening study lamp on." : "Daylight restored.",
        next ? "☾" : "☀"
      );
      return next;
    });
  }, [showToast]);

  const toggleQuiet = useCallback(() => {
    setQuietMode((prev) => {
      const next = !prev;
      showToast(
        next
          ? "Quiet reading mode — board tucked away."
          : "Returned to the Study Board.",
        "✦"
      );
      return next;
    });
  }, [showToast]);

  const selectTactic = useCallback((idx: number) => {
    const t = TACTICS[idx];
    setTacticIdx(idx);
    setTacticHint(false);
    setTacticMsg(t.prompt);
    setTacticStatus("");
    setFreePlay(false);
  }, []);

  const openStudy = useCallback((id: string) => {
    setTab("studies");
    setActiveStudyId(id);
    setStudyStepIdx(0);
    setFreePlay(false);
    sound.playMove();
  }, []);

  const activeStudy = useMemo(
    () => STUDIES.find((s) => s.id === activeStudyId) || null,
    [activeStudyId]
  );

  // Derive active board position from current tab + selection
  const boardView = useMemo((): {
    fen: string;
    title: string;
    badge: string;
    evalScore: number;
    arrow?: BoardArrow | null;
    tacticMode?: boolean;
  } => {
    if (tab === "tactics") {
      const t = TACTICS[tacticIdx];
      return {
        fen: t.fen,
        title: t.title,
        badge: tacticStatus === "solved" ? "Solved!" : "White to Move",
        evalScore: tacticStatus === "solved" ? t.evalSolved : t.evalBefore,
        tacticMode: true,
      };
    }

    if (tab === "studies" && activeStudy) {
      if (activeStudy.boardSteps?.length) {
        const st = activeStudy.boardSteps[studyStepIdx] || activeStudy.boardSteps[0];
        return {
          fen: st.fen,
          title: activeStudy.title,
          badge: st.move,
          evalScore: st.evalScore,
          arrow: st.arrow || null,
        };
      }
      const recovered =
        activeStudy.recoveredEval !== undefined &&
        recoveredStudyIds.has(activeStudy.id);
      return {
        fen:
          activeStudy.fen ||
          "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
        title: activeStudy.title,
        badge: `${activeStudy.glyph} ${activeStudy.category}`,
        evalScore: recovered ? activeStudy.recoveredEval! : activeStudy.evalScore,
      };
    }

    const step = PROFILE.openingBio[openingIdx] || PROFILE.openingBio[0];
    return {
      fen: step.fen,
      title: `${step.move} — ${step.title}`,
      badge: "Opening Line",
      evalScore: step.evalScore,
      arrow: step.arrow,
    };
  }, [
    tab,
    tacticIdx,
    tacticStatus,
    activeStudy,
    studyStepIdx,
    recoveredStudyIds,
    openingIdx,
  ]);

  const stepSequence = useCallback(
    (delta: number) => {
      if (tab === "opening") {
        setOpeningIdx((prev) => {
          const next = Math.max(
            0,
            Math.min(PROFILE.openingBio.length - 1, prev + delta)
          );
          if (next !== prev) {
            sound.playMove();
            setFreePlay(false);
          }
          return next;
        });
      } else if (tab === "studies" && activeStudy?.boardSteps?.length) {
        setStudyStepIdx((prev) => {
          const next = Math.max(
            0,
            Math.min(activeStudy.boardSteps!.length - 1, prev + delta)
          );
          if (next !== prev) {
            sound.playMove();
            setFreePlay(false);
          }
          return next;
        });
      } else if (tab === "tactics") {
        const next = (tacticIdx + delta + TACTICS.length) % TACTICS.length;
        selectTactic(next);
      }
    },
    [tab, activeStudy, tacticIdx, selectTactic]
  );

  // Global keyboard shortcuts (Cmd+K, Left/Right arrows, F to flip)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
        setPaletteOpen(false);
        return;
      }
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || paletteOpen) return;

      if (e.key === "ArrowRight") stepSequence(1);
      else if (e.key === "ArrowLeft") stepSequence(-1);
      else if (e.key.toLowerCase() === "f") {
        setFlipped((f) => !f);
        sound.playMove();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paletteOpen, stepSequence]);

  const handleTacticMove = useCallback(
    (from: string, to: string) => {
      const t = TACTICS[tacticIdx];
      if (from === t.solution.from && to === t.solution.to) {
        setSolvedTactics((prev) => {
          const next = new Set(prev);
          next.add(t.id);
          localStorage.setItem("study_solved_tactics", JSON.stringify([...next]));
          return next;
        });
        setTacticMsg(t.explanation);
        setTacticStatus("solved");
        showToast(`Solved ${t.title}!`, "!");
        return true;
      }
      setTacticMsg(
        `Not quite (${from} → ${to}). Look for the most forcing move for White.`
      );
      setTacticStatus("error");
      return false;
    },
    [tacticIdx, showToast]
  );

  const paletteActions: PaletteAction[] = useMemo(
    () => [
      {
        id: "tab-opening",
        label: "Go to Opening & Bio",
        hint: "Tab 01",
        run: () => {
          setTab("opening");
          setActiveStudyId(null);
        },
      },
      {
        id: "tab-studies",
        label: "Browse All Studies & Notes",
        hint: "Tab 02",
        run: () => {
          setTab("studies");
          setActiveStudyId(null);
        },
      },
      ...STUDIES.map((s) => ({
        id: `study-${s.id}`,
        label: `Read: ${s.title}`,
        hint: `${s.glyph} ${s.category}`,
        run: () => openStudy(s.id),
      })),
      {
        id: "tab-work",
        label: "View Games & Software Work",
        hint: "Tab 03",
        run: () => {
          setTab("work");
          setActiveStudyId(null);
        },
      },
      {
        id: "tab-tactics",
        label: "Solve Chess Tactics",
        hint: "Tab 04",
        run: () => {
          setTab("tactics");
          selectTactic(tacticIdx);
        },
      },
      {
        id: "theme-walnut",
        label: "Switch Board → Tournament Walnut",
        hint: "Theme",
        run: () => changeBoardTheme("walnut"),
      },
      {
        id: "theme-club",
        label: "Switch Board → Club Forest Green",
        hint: "Theme",
        run: () => changeBoardTheme("club"),
      },
      {
        id: "theme-slate",
        label: "Switch Board → Slate & Marble",
        hint: "Theme",
        run: () => changeBoardTheme("slate"),
      },
      {
        id: "action-flip",
        label: "Flip Chessboard",
        hint: "Key: F",
        run: () => {
          setFlipped((f) => !f);
          sound.playMove();
        },
      },
      {
        id: "action-lamp",
        label: "Toggle Evening Study Lamp",
        hint: "Light",
        run: toggleLamp,
      },
      {
        id: "action-quiet",
        label: "Toggle Quiet Reading Mode",
        hint: "Focus",
        run: toggleQuiet,
      },
    ],
    [changeBoardTheme, openStudy, selectTactic, tacticIdx, toggleLamp, toggleQuiet]
  );

  const filteredStudies = useMemo(() => {
    if (categoryFilter === "All") return STUDIES;
    return STUDIES.filter((s) => s.category === categoryFilter);
  }, [categoryFilter]);

  return (
    <div
      data-board={boardTheme}
      className={`relative min-h-screen transition-colors duration-500 ${
        quietMode ? "bg-[#f6f2e9]" : ""
      }`}
    >
      {/* Tabletop Walnut Wood Background & Lamp Atmosphere */}
      <div
        aria-hidden="true"
        className={`tabletop-bg fixed inset-0 -z-20 transition-all duration-500 ${
          quietMode
            ? "opacity-[0.07]"
            : lampOn
            ? "brightness-[0.55] contrast-[1.08]"
            : ""
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 transition-all duration-500"
        style={{
          background: quietMode
            ? "none"
            : lampOn
            ? "radial-gradient(circle 680px at 32% 28%, rgba(246, 192, 108, 0.22) 0%, rgba(16, 10, 6, 0.72) 100%)"
            : "radial-gradient(ellipse 70% 60% at 18% 12%, rgba(255, 244, 218, 0.14) 0%, transparent 65%), radial-gradient(ellipse 65% 65% at 85% 90%, rgba(12, 7, 4, 0.42) 0%, transparent 72%)",
        }}
      />

      {/* Sticky Top Study Bar */}
      <header
        className={`sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b px-3 backdrop-blur-md transition-colors duration-300 sm:px-6 ${
          lampOn && !quietMode
            ? "border-[#f4c478]/20 bg-[#1a1410]/88 text-[#f4ece0]"
            : "border-[#1f1914]/12 bg-[#f5efe3]/90 text-[#1f1914]"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setQuietMode(false);
            setTab("opening");
            setActiveStudyId(null);
            setOpeningIdx(0);
          }}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1 transition hover:opacity-85"
        >
          <span
            aria-hidden="true"
            className="chop-font inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] bg-[#be3a2b] text-base font-bold text-[#fdf6ec] shadow-[inset_0_0_0_1.5px_rgba(255,245,232,0.38),0_2px_5px_rgba(130,32,20,0.32)]"
          >
            {PROFILE.chop}
          </span>
          <span className="whitespace-nowrap font-serif text-[15px] font-semibold tracking-tight sm:text-[17px]">
            {PROFILE.name}
          </span>
          <span className="hidden opacity-35 md:inline">·</span>
          <span className="hidden font-mono text-[11px] opacity-65 md:inline">
            The Study Board
          </span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Board Surface Theme Switcher with Framer Motion layoutId pill */}
          <div
            role="group"
            aria-label="Board theme"
            className={`relative inline-flex items-center gap-0.5 rounded-full p-0.5 ${
              lampOn && !quietMode ? "bg-white/10" : "bg-[#1f1914]/8"
            }`}
          >
            {BOARD_THEMES.map((t) => {
              const isActive = boardTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => changeBoardTheme(t.id)}
                  title={`${t.label} Board`}
                  className={`relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium transition-colors sm:px-2.5 ${
                    isActive
                      ? "text-[#1f1914]"
                      : lampOn && !quietMode
                      ? "text-[#f4ece0]/85 hover:text-[#f4ece0]"
                      : "text-[#1f1914]/70 hover:text-[#1f1914]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-board-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#fbf8f1] shadow-sm"
                    />
                  )}
                  <span
                    className="h-2 w-2 rounded-full border border-black/20"
                    style={{ backgroundColor: t.dot }}
                  />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleLamp}
            aria-pressed={lampOn}
            title="Toggle Evening Study Lamp"
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition ${
              lampOn
                ? "border-[#f2be6b] bg-[#f2be6b] text-[#1f1711]"
                : "border-[#1f1914]/20 bg-white/55 text-[#1f1914] hover:bg-[#fbf8f1]"
            }`}
          >
            {lampOn ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">Lamp</span>
          </button>

          <button
            type="button"
            onClick={toggleQuiet}
            aria-pressed={quietMode}
            title="Quiet Reading Mode"
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition ${
              quietMode
                ? "border-[#1f1914] bg-[#1f1914] text-[#f5efe3]"
                : lampOn
                ? "border-[#f4d6aa]/25 bg-[#fff8ec]/12 text-[#f4ece0] hover:bg-[#fbf8f1] hover:text-[#1f1914]"
                : "border-[#1f1914]/20 bg-white/55 text-[#1f1914] hover:bg-[#fbf8f1]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Quiet</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const on = sound.toggle();
              setSoundOn(on);
              showToast(
                on ? "Wooden chess sounds enabled." : "Sounds muted.",
                "♪"
              );
            }}
            aria-pressed={soundOn}
            title="Toggle Wooden Chess Sounds"
            aria-label="Toggle Sounds"
            className={`inline-flex cursor-pointer items-center justify-center rounded-full border p-1.5 transition ${
              soundOn
                ? "border-[#be3a2b] bg-[#be3a2b] text-[#fff8f0]"
                : lampOn && !quietMode
                ? "border-[#f4d6aa]/25 bg-[#fff8ec]/12 text-[#f4ece0] hover:bg-[#fbf8f1] hover:text-[#1f1914]"
                : "border-[#1f1914]/20 bg-white/55 text-[#1f1914] hover:bg-[#fbf8f1]"
            }`}
          >
            {soundOn ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            title="Quick Jump Palette (⌘K)"
            className={`hidden cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition sm:inline-flex ${
              lampOn && !quietMode
                ? "border-[#f4d6aa]/25 bg-[#fff8ec]/12 text-[#f4ece0] hover:bg-[#fbf8f1] hover:text-[#1f1914]"
                : "border-[#1f1914]/20 bg-white/55 text-[#1f1914] hover:bg-[#fbf8f1]"
            }`}
          >
            <Command className="h-3 w-3" />
            <span className="font-mono text-[10.5px]">K</span>
          </button>
        </div>
      </header>

      {/* Main Two-Column Study Workspace */}
      <main
        className={`mx-auto grid max-w-[1280px] items-start gap-5 px-3.5 pt-5 pb-12 sm:px-6 sm:pt-7 ${
          quietMode
            ? "max-w-[780px] grid-cols-1"
            : "grid-cols-1 lg:grid-cols-[minmax(340px,468px)_minmax(0,1fr)] lg:gap-7"
        }`}
      >
        {/* Left Column: Mechanical Chess Clock + Live Analysis Board */}
        {!quietMode && (
          <aside className="mx-auto flex w-full max-w-[468px] flex-col gap-3 lg:sticky lg:top-[76px]">
            <ChessClock
              onFlagFall={() =>
                showToast("Flag fell! Reset the clock for a fresh study.", "⏱")
              }
            />
            <ChessBoard
              fen={boardView.fen}
              title={boardView.title}
              badge={boardView.badge}
              evalScore={boardView.evalScore}
              arrow={boardView.arrow}
              tacticMode={boardView.tacticMode}
              onTacticMove={handleTacticMove}
              onPrev={() => stepSequence(-1)}
              onNext={() => stepSequence(1)}
              flipped={flipped}
              onToggleFlip={() => {
                setFlipped((f) => !f);
                sound.playMove();
              }}
              freePlay={freePlay}
              onToggleFreePlay={() => {
                setFreePlay((prev) => {
                  const next = !prev;
                  showToast(
                    next
                      ? "Free Analysis enabled — play any legal move."
                      : "Returned to guided study mode.",
                    "♞"
                  );
                  return next;
                });
              }}
              onToast={showToast}
            />
          </aside>
        )}

        {/* Right Column: Annotated Study Notebook */}
        <section
          aria-label="Annotated Study Notebook"
          className={`flex min-h-[600px] flex-col overflow-hidden rounded-2xl border border-[#1f1914]/18 bg-[#fbf8f1] ${
            quietMode
              ? "shadow-[0_12px_32px_rgba(31,25,20,0.08)]"
              : "shadow-[0_26px_56px_-16px_rgba(10,6,3,0.54)]"
          }`}
        >
          {/* Notebook Tabs with Framer Motion layoutId underline */}
          <nav
            role="tablist"
            aria-label="Notebook sections"
            className="flex items-center justify-between border-b border-[#1f1914]/12 bg-[#ede5d4] px-2 pt-2 sm:justify-start sm:gap-1 sm:px-5 sm:pt-3"
          >
            {TABS.map((item) => {
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setTab(item.id);
                    if (item.id !== "studies") setActiveStudyId(null);
                    if (item.id === "tactics") selectTactic(tacticIdx);
                    else setFreePlay(false);
                  }}
                  className={`relative cursor-pointer px-1.5 pt-2 pb-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors sm:px-3.5 sm:text-[13.5px] ${
                    isActive
                      ? "text-[#1f1914]"
                      : "text-[#54493f] hover:text-[#1f1914]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`hidden font-mono text-[10.5px] sm:inline ${
                        isActive ? "text-[#be3a2b]" : "text-[#827568]"
                      }`}
                    >
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="notebook-tab-underline"
                      transition={{ type: "spring", stiffness: 450, damping: 34 }}
                      className="absolute right-0 bottom-0 left-0 h-[2.5px] bg-[#be3a2b]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Animated Tab Content */}
          <div className="flex-1 p-5 sm:p-7">
            <AnimatePresence mode="wait">
              {tab === "opening" && (
                <motion.div
                  key="tab-opening"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="mb-5 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <img
                      src={PROFILE.avatar}
                      alt={PROFILE.name}
                      className="h-[72px] w-[72px] shrink-0 rounded-xl border-2 border-[#fbf8f1] object-cover shadow-md"
                    />
                    <div>
                      <h1 className="font-serif text-[30px] leading-tight font-semibold tracking-tight text-[#1f1914] sm:text-[32px]">
                        {PROFILE.name}
                      </h1>
                      <p className="mt-1 text-[14.5px] leading-relaxed text-[#54493f]">
                        {PROFILE.headline}
                      </p>
                    </div>
                  </div>

                  {/* Currently on the Board ("Now" Box) */}
                  <section
                    aria-label="Currently on the board"
                    className="mb-6 rounded-r-xl border border-[#1f1914]/12 border-l-[3px] border-l-[#2c553b] bg-[#f5efe3] px-4 py-3.5"
                  >
                    <div className="mb-2.5 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider text-[#2c553b]">
                      <span>{PROFILE.nowCard.updated}</span>
                      <span>{PROFILE.domain}</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {PROFILE.nowCard.items.map((item) => (
                        <div
                          key={item.label}
                          className="grid grid-cols-[26px_1fr] items-baseline gap-2 text-[13.5px] leading-relaxed sm:grid-cols-[26px_88px_1fr]"
                        >
                          <span
                            className={`inline-flex h-[22px] min-w-[24px] items-center justify-center rounded px-1 font-mono text-[11px] font-bold ${glyphBadgeStyle(
                              item.glyph
                            )}`}
                          >
                            {item.glyph}
                          </span>
                          <strong className="hidden font-mono text-[11px] text-[#1f1914] sm:inline">
                            {item.label}
                          </strong>
                          <span className="text-[#54493f]">{item.text}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#827568]">
                    <span>Annotated Opening · Click any move to replay</span>
                    <span className="hidden sm:inline">← / → keys</span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {PROFILE.openingBio.map((step, i) => {
                      const active = i === openingIdx;
                      return (
                        <button
                          key={step.move}
                          type="button"
                          onClick={() => {
                            setOpeningIdx(i);
                            setFreePlay(false);
                            sound.playMove();
                          }}
                          className={`w-full cursor-pointer rounded-xl border px-3.5 py-3 text-left transition ${
                            active
                              ? "border-[#be3a2b] bg-white shadow-[0_4px_14px_rgba(190,58,43,0.08)]"
                              : "border-[#1f1914]/12 bg-[#fffdf9] hover:translate-x-0.5 hover:border-[#1f1914]/25"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="min-w-[62px] rounded bg-[#be3a2b]/11 px-2 py-0.5 text-center font-mono text-[11.5px] font-bold text-[#be3a2b]">
                              {step.move}
                            </span>
                            <span className="font-serif text-[16.5px] font-semibold text-[#1f1914]">
                              {step.title}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#54493f] sm:pl-[72px]">
                            {step.body}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#1f1914]/12 pt-5">
                    <button
                      type="button"
                      onClick={() => setTab("studies")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1f1914] px-4 py-2 text-[13px] font-semibold text-[#f5efe3] transition hover:bg-[#be3a2b]"
                    >
                      Browse Studies &amp; Notes →
                    </button>
                    <a
                      href={PROFILE.links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1f1914]/20 px-3.5 py-2 text-[13px] font-medium text-[#1f1914] transition hover:bg-[#1f1914]/6"
                    >
                      GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={PROFILE.links.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1f1914]/20 px-3.5 py-2 text-[13px] font-medium text-[#1f1914] transition hover:bg-[#1f1914]/6"
                    >
                      LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={PROFILE.links.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1f1914]/20 px-3.5 py-2 text-[13px] font-medium text-[#1f1914] transition hover:bg-[#1f1914]/6"
                    >
                      Resume PDF <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={PROFILE.links.email}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1f1914]/20 px-3.5 py-2 text-[13px] font-medium text-[#1f1914] transition hover:bg-[#1f1914]/6"
                    >
                      Email
                    </a>
                  </div>
                </motion.div>
              )}

              {tab === "studies" && !activeStudy && (
                <motion.div
                  key="tab-studies-index"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
                    <div
                      role="group"
                      aria-label="Filter studies by category"
                      className="flex flex-wrap gap-1.5"
                    >
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategoryFilter(cat)}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                            categoryFilter === cat
                              ? "border-[#1f1914] bg-[#1f1914] text-[#f5efe3]"
                              : "border-[#1f1914]/20 bg-[#f5efe3] text-[#54493f] hover:border-[#1f1914]/40"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-[11px] text-[#827568]">
                      ! Insight · !? Exploring · ? Lesson · ∞ Open
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    {filteredStudies.map((study) => (
                      <motion.button
                        key={study.id}
                        type="button"
                        layout
                        onClick={() => openStudy(study.id)}
                        className="flex w-full cursor-pointer flex-col gap-1.5 rounded-xl border border-[#1f1914]/12 bg-[#fffdf9] px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-[#be3a2b] hover:shadow-md"
                      >
                        <div className="flex items-center gap-2 font-mono text-[11px] text-[#827568]">
                          <span
                            className={`inline-flex h-[22px] min-w-[24px] items-center justify-center rounded px-1 font-bold ${glyphBadgeStyle(
                              study.glyph
                            )}`}
                          >
                            {study.glyph}
                          </span>
                          <span>{study.category}</span>
                          <span>·</span>
                          <span>{study.readTime}</span>
                          {(study.widget || study.boardSteps) && (
                            <span className="ml-auto inline-flex items-center gap-1 rounded bg-[#2c553b]/12 px-2 py-0.5 text-[10px] font-medium text-[#2c553b]">
                              <Sparkles className="h-2.5 w-2.5" /> Interactive
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif text-[20px] leading-snug font-semibold text-[#1f1914]">
                          {study.title}
                        </h3>
                        <p className="text-[13.5px] leading-relaxed text-[#54493f]">
                          {study.subtitle}
                        </p>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {tab === "studies" && activeStudy && (
                <motion.article
                  key={`study-${activeStudy.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveStudyId(null)}
                    className="mb-3.5 inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs font-semibold text-[#be3a2b] hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to Studies &amp; Notes
                  </button>

                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#827568]">
                    <span
                      className={`inline-flex h-[22px] min-w-[24px] items-center justify-center rounded px-1 font-bold ${glyphBadgeStyle(
                        activeStudy.glyph
                      )}`}
                    >
                      {activeStudy.glyph}
                    </span>
                    <span>{activeStudy.glyphLabel}</span>
                    <span>·</span>
                    <span>{activeStudy.category}</span>
                    <span>·</span>
                    <span>{activeStudy.readTime}</span>
                  </div>

                  <h2 className="mt-2 font-serif text-[28px] leading-tight font-semibold text-[#1f1914]">
                    {activeStudy.title}
                  </h2>
                  <p className="mt-2 mb-5 text-[15px] leading-relaxed text-[#54493f]">
                    {activeStudy.subtitle}
                  </p>

                  {/* Interactive Stepped Board Sequence */}
                  {activeStudy.boardSteps && activeStudy.boardSteps.length > 0 && (
                    <div className="mb-5 flex flex-col gap-2.5 rounded-xl border border-[#1f1914]/12 bg-[#f5efe3] p-3.5">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#827568]">
                        <span>INTERACTIVE BOARD SEQUENCE · Click a step</span>
                        <span>
                          {studyStepIdx + 1} / {activeStudy.boardSteps.length}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeStudy.boardSteps.map((st, idx) => (
                          <button
                            key={st.move}
                            type="button"
                            onClick={() => {
                              setStudyStepIdx(idx);
                              setFreePlay(false);
                              sound.playMove();
                            }}
                            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-[11.5px] transition ${
                              idx === studyStepIdx
                                ? "border-[#be3a2b] bg-[#be3a2b] text-[#fff8f0]"
                                : "border-[#1f1914]/20 bg-[#fbf8f1] text-[#1f1914] hover:border-[#1f1914]/45"
                            }`}
                          >
                            {st.move}
                          </button>
                        ))}
                      </div>
                      <p className="pt-1 text-[13.5px] leading-relaxed text-[#54493f]">
                        <strong className="text-[#1f1914]">
                          {activeStudy.boardSteps[studyStepIdx].label}:
                        </strong>{" "}
                        {activeStudy.boardSteps[studyStepIdx].note}
                      </p>
                    </div>
                  )}

                  {/* Embedded Interactive Force-Graph Physics Sandbox */}
                  {activeStudy.widget === "force-graph" && <ForceGraphLab />}

                  {/* Essay Sections & Collapsible Variations */}
                  {activeStudy.sections.map((sec) => (
                    <section key={sec.heading} className="mb-5">
                      <h4 className="mb-1.5 font-serif text-[19px] font-semibold text-[#1f1914]">
                        {sec.heading}
                      </h4>
                      <p className="text-[14.5px] leading-[1.72] text-[#54493f]">
                        {sec.body}
                      </p>
                      {sec.variation && (
                        <div className="mt-3 rounded-r-lg border-l-[3px] border-l-[#b58c44] bg-[#f5efe3] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#54493f]">
                          {sec.variation}
                        </div>
                      )}
                    </section>
                  ))}

                  {/* Eval Bar Recovery Easter Egg for Mistake Studies */}
                  {activeStudy.recoveredEval !== undefined && (
                    <button
                      type="button"
                      onClick={() => {
                        setRecoveredStudyIds((prev) => {
                          const next = new Set(prev);
                          next.add(activeStudy.id);
                          return next;
                        });
                        sound.playSolved();
                        showToast(
                          `Position recovered! Eval jumped from ${activeStudy.evalScore} to +${activeStudy.recoveredEval!.toFixed(1)}.`,
                          "!"
                        );
                      }}
                      className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1f1914]/20 px-3.5 py-2 text-[13px] font-medium text-[#1f1914] transition hover:bg-[#1f1914] hover:text-[#f5efe3]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Apply the lesson (Watch Eval Bar recover → +
                      {activeStudy.recoveredEval.toFixed(1)})
                    </button>
                  )}
                </motion.article>
              )}

              {tab === "work" && (
                <motion.div
                  key="tab-work"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#827568]">
                    <span>Selected Games · Software Projects</span>
                    <span>{GAMES_AND_WORK.projects.length} Repositories</span>
                  </div>

                  <div className="mb-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {GAMES_AND_WORK.projects.map((p) => (
                      <article
                        key={p.title}
                        className="flex flex-col gap-2 rounded-xl border border-[#1f1914]/12 bg-[#fffdf9] p-4"
                      >
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#2c553b]">
                          {p.result}
                        </div>
                        <h3 className="font-serif text-[18px] font-semibold text-[#1f1914]">
                          {p.title}
                        </h3>
                        <p className="flex-1 text-[13px] leading-relaxed text-[#54493f]">
                          {p.description}
                        </p>
                        <div className="flex items-center justify-between gap-2 border-t border-[#1f1914]/10 pt-2 font-mono text-[10.5px] text-[#827568]">
                          <span>{p.opening}</span>
                          <a
                            href={p.code}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 font-semibold text-[#be3a2b] hover:underline"
                          >
                            Code <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[#827568]">
                    Tournament History · Experience
                  </div>
                  <div className="mb-5 flex flex-col gap-2.5">
                    {GAMES_AND_WORK.experience.map((e) => (
                      <div
                        key={e.role}
                        className="grid grid-cols-1 gap-1 rounded-xl border border-[#1f1914]/12 bg-[#f5efe3] px-3.5 py-3 sm:grid-cols-[112px_1fr] sm:gap-3.5"
                      >
                        <div className="font-mono text-[11px] font-semibold text-[#be3a2b]">
                          {e.period}
                        </div>
                        <div>
                          <h4 className="font-serif text-[16.5px] font-semibold text-[#1f1914]">
                            {e.role}
                          </h4>
                          <div className="mt-0.5 mb-1 font-mono text-[11px] text-[#827568]">
                            {e.org}
                          </div>
                          <p className="text-[13px] leading-relaxed text-[#54493f]">
                            {e.summary}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[#827568]">
                    Repertoire · Tools &amp; Languages
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {GAMES_AND_WORK.skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-md border border-[#1f1914]/12 bg-[#f5efe3] px-2.5 py-1 font-mono text-[11px] text-[#54493f]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}

              {tab === "tactics" && (
                <motion.div
                  key="tab-tactics"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[#827568]">
                    Play the Study Board · Verified Tactics (
                    {solvedTactics.size}/{TACTICS.length} solved)
                  </div>

                  <div className="mb-4 flex flex-wrap gap-2">
                    {TACTICS.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectTactic(idx)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-3 py-1.5 font-mono text-[11.5px] transition ${
                          idx === tacticIdx
                            ? "border-[#1f1914] bg-[#1f1914] text-[#f5efe3]"
                            : "border-[#1f1914]/20 bg-[#f5efe3] text-[#1f1914] hover:border-[#1f1914]/45"
                        }`}
                      >
                        {solvedTactics.has(item.id) && (
                          <Check className="h-3 w-3 text-[#4aa96c]" />
                        )}
                        <span>Puzzle {idx + 1}</span>
                      </button>
                    ))}
                  </div>

                  <h2 className="font-serif text-[24px] font-semibold text-[#1f1914]">
                    {TACTICS[tacticIdx].title}
                  </h2>

                  <div
                    className={`my-3.5 rounded-xl border px-4 py-3.5 text-[14px] leading-relaxed ${
                      tacticStatus === "solved"
                        ? "border-[#2c553b]/35 bg-[#2c553b]/12 text-[#2c553b]"
                        : tacticStatus === "error"
                        ? "border-[#be3a2b]/35 bg-[#be3a2b]/11 text-[#be3a2b]"
                        : "border-[#1f1914]/12 bg-[#f5efe3] text-[#1f1914]"
                    }`}
                  >
                    {tacticMsg}
                  </div>

                  {tacticHint && (
                    <p className="mb-3.5 text-[13.5px] leading-relaxed text-[#54493f]">
                      <strong className="text-[#1f1914]">Hint:</strong>{" "}
                      {TACTICS[tacticIdx].hint}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTacticHint(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1f1914]/20 px-3.5 py-2 text-[13px] font-medium text-[#1f1914] transition hover:bg-[#1f1914]/6"
                    >
                      <Lightbulb className="h-3.5 w-3.5" /> Show Hint
                    </button>
                    <button
                      type="button"
                      onClick={() => selectTactic(tacticIdx)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1f1914]/20 px-3.5 py-2 text-[13px] font-medium text-[#1f1914] transition hover:bg-[#1f1914]/6"
                    >
                      Reset Puzzle
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        selectTactic((tacticIdx + 1) % TACTICS.length)
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1f1914] px-4 py-2 text-[13px] font-semibold text-[#f5efe3] transition hover:bg-[#be3a2b]"
                    >
                      Next Puzzle →
                    </button>
                  </div>

                  <div className="mt-5 rounded-r-lg border-l-[3px] border-l-[#b58c44] bg-[#f5efe3] px-3.5 py-3 text-[13px] leading-relaxed text-[#54493f]">
                    <strong className="text-[#1f1914]">Powered by chess.js:</strong>{" "}
                    Click any white piece to see FIDE-legal moves. Want to play a
                    live mini-game? Toggle{" "}
                    <code className="font-mono text-xs">Free</code> and{" "}
                    <code className="font-mono text-xs">Bot</code> right below
                    the board.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* Cmd+K Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        actions={paletteActions}
      />

      {/* Spring-Animated Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#18130f]/95 px-4 py-2 text-[13px] text-[#f5efe3] shadow-xl"
          >
            <span className="chop-font inline-flex h-5 w-5 items-center justify-center rounded bg-[#be3a2b] text-[11px] font-bold text-[#fff6ec]">
              {toast.glyph}
            </span>
            <span className="whitespace-nowrap">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
