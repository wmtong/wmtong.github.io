export type AnnotationGlyph = "!" | "!?" | "?" | "∞";
export type StudyCategory = "Tech" | "Learning" | "Chess" | "Reflections";

export interface BoardArrow {
  from: string;
  to: string;
}

export interface OpeningMove {
  move: string;
  fen: string;
  evalScore: number;
  arrow: BoardArrow;
  title: string;
  body: string;
}

export interface StudyBoardStep {
  label: string;
  move: string;
  fen: string;
  evalScore: number;
  arrow?: BoardArrow;
  note: string;
}

export interface StudySection {
  heading: string;
  body: string;
  variation?: string;
}

export interface Study {
  id: string;
  title: string;
  subtitle: string;
  category: StudyCategory;
  glyph: AnnotationGlyph;
  glyphLabel: string;
  date: string;
  readTime: string;
  evalScore: number;
  recoveredEval?: number;
  fen?: string;
  boardSteps?: StudyBoardStep[];
  widget?: "force-graph";
  sections: StudySection[];
}

export interface ProjectItem {
  title: string;
  opening: string;
  result: string;
  description: string;
  code: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  org: string;
  summary: string;
}

export interface TacticPuzzle {
  id: string;
  title: string;
  prompt: string;
  fen: string;
  solution: { from: string; to: string };
  evalBefore: number;
  evalSolved: number;
  hint: string;
  explanation: string;
}

export const PROFILE = {
  name: "William Tong",
  chop: "童",
  handle: "wmtong",
  domain: "willtong.com",
  headline:
    "Annotated notes on software, strategy, and what I’m learning right now.",
  subhead: "Software Engineer · Washington University in St. Louis (CS & Finance)",
  avatar: "/img/avatar.jpg",
  links: {
    github: "https://github.com/wmtong",
    linkedin: "https://www.linkedin.com/in/wmtong",
    resume: "/resume.pdf",
    email: "mailto:wmtong@wustl.edu",
  },
  nowCard: {
    updated: "Currently on the board",
    items: [
      {
        glyph: "!?" as AnnotationGlyph,
        label: "Building",
        text: "Thoughtful software systems, developer tools, and interactive visualizers.",
      },
      {
        glyph: "!" as AnnotationGlyph,
        label: "Studying",
        text: "Endgame invariants, distributed reliability, and how to explain complex tech simply.",
      },
      {
        glyph: "∞" as AnnotationGlyph,
        label: "Off the clock",
        text: "Chasing baseline tennis rallies, quiet Sunday rhythms, and sharing good meals with family & friends.",
      },
    ],
  },
  openingBio: [
    {
      move: "1. e4",
      fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
      evalScore: 0.3,
      arrow: { from: "e2", to: "e4" },
      title: "First principles & curiosity",
      body: "I’m William—a software engineer drawn to tough problems, clean abstractions, and building things that actually feel good to use.",
    },
    {
      move: "1... e5",
      fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
      evalScore: 0.2,
      arrow: { from: "e7", to: "e5" },
      title: "Foundations at WashU",
      body: "Studied Computer Science with a minor in Finance at Washington University in St. Louis, where I also mentored students as a Data Structures & Algorithms TA.",
    },
    {
      move: "2. Nf3",
      fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
      evalScore: 0.35,
      arrow: { from: "g1", to: "f3" },
      title: "Developing pieces — shipping real software",
      body: "From decoupling monoliths with React, D3, and Docker at Cerner to shipping iOS apps and campus software, I care about systems that stay calm under pressure.",
    },
    {
      move: "2... Nc6",
      fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      evalScore: 0.25,
      arrow: { from: "b8", to: "c6" },
      title: "Why a Study Board?",
      body: "Chess is how I like to think: simplify the noise, spot the invariants, test a variation, and annotate your mistakes honestly so the next game is cleaner.",
    },
    {
      move: "3. Bc4",
      fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
      evalScore: 0.4,
      arrow: { from: "f1", to: "c4" },
      title: "Teaching & learning in public",
      body: "This site is my open notebook—a place to share interactive engineering explainers, things I’m actively learning, and ideas worth passing along.",
    },
    {
      move: "3... Bc5",
      fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      evalScore: 0.3,
      arrow: { from: "f8", to: "c5" },
      title: "Grounded beyond the screen",
      body: "Away from code, my Christian faith, Chinese-American family roots, and competitive tennis keep me grounded in humility, hospitality, and joy.",
    },
  ] satisfies OpeningMove[],
};

/**
 * Add any new teaching guide, technical explainer, or learning note here.
 */
export const STUDIES: Study[] = [
  {
    id: "force-directed-graphs",
    title: "How Force-Directed Graphs Settle Into Order",
    subtitle:
      "An interactive visual guide to springs, repulsion, and why physics layouts feel alive.",
    category: "Tech",
    glyph: "!",
    glyphLabel: "Interactive Explainer",
    date: "Tech Study",
    readTime: "3 min",
    evalScore: 1.6,
    fen: "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 6",
    widget: "force-graph",
    sections: [
      {
        heading: "Every graph layout is just a tug-of-war",
        body: "When I built my React + D3 graph visualizer, the coolest realization was that force-directed layouts aren’t really layout algorithms—they’re tiny physics simulations. Every pair of nodes pushes apart like magnets (Coulomb repulsion), while connected edges pull together like rubber bands (Hooke’s law).",
      },
      {
        heading: "Try tuning the forces above",
        body: "Drag any node on the canvas and watch the neighbors react. Crank up Repulsion to spread clusters cleanly apart, or tighten Link Spring to pull related modules into tight neighborhoods.",
        variation:
          "Sideline (Why D3 cools down): Without an energy alpha decay (simulated annealing), nodes would jiggle forever. Cooling slows motion smoothly until the graph settles into a low-energy equilibrium.",
      },
      {
        heading: "Where this mental model shows up in engineering",
        body: "Good system architecture balances the exact same two forces: cohesion (pulling tightly related logic together) and decoupling (pushing unrelated concerns apart so one change doesn’t shake the whole graph).",
      },
    ],
  },
  {
    id: "debugging-like-an-endgame",
    title: "Debugging Production Systems Like a Chess Endgame",
    subtitle:
      "Why stripping a messy problem down to invariants beats guessing under time pressure.",
    category: "Tech",
    glyph: "!",
    glyphLabel: "Engineering Craft",
    date: "Tech Study",
    readTime: "4 min",
    evalScore: 2.1,
    boardSteps: [
      {
        label: "1. The Noisy Middlegame",
        move: "24. Rxd5?",
        fen: "2r2rk1/pp2bppp/2n1p3/3qP3/3P4/2NB1N2/PP3PPP/2RR2K1 w - - 0 24",
        evalScore: -0.9,
        arrow: { from: "d1", to: "d5" },
        note: "When twenty pieces crowd the board—like an incident with five microservices firing alerts—impulsive fixes usually blunder a bigger invariant.",
      },
      {
        label: "2. Simplify to One Invariant",
        move: "24. Nxd5!",
        fen: "2r2rk1/pp2bppp/4p3/3NP3/3P4/3B1N2/PP3PPP/2RR2K1 b - - 0 24",
        evalScore: 1.4,
        arrow: { from: "c3", to: "d5" },
        note: "Instead of guessing, trade down complexity: reproduce deterministically, freeze one input, and cut the search space in half with every check.",
      },
      {
        label: "3. The Clean Endgame",
        move: "41. Ke4!",
        fen: "8/5pk1/4p3/8/4K3/5P2/6P1/8 w - - 0 41",
        evalScore: 2.4,
        arrow: { from: "e3", to: "e4" },
        note: "Once only the essential state remains on the board, the root cause isn’t mysterious anymore—it’s forced.",
      },
    ],
    sections: [
      {
        heading: "Resist the blitz-mode reflex",
        body: "When a bug breaks in production, adrenaline nudges you into playing bullet chess: tweaking config flags, re-running jobs, and hoping the symptom vanishes. Almost every long outage gets longer because of an untested hunch.",
      },
      {
        heading: "Trade down the board",
        body: "Strong endgame players don’t calculate twenty chaotic lines—they trade into positions where one clear truth decides everything. In code, that means writing down the minimal failing assertion before touching the fix.",
        variation:
          "Checklist before editing code: (1) Can I reproduce it in one command? (2) What invariant was violated? (3) How will a test catch this forever?",
      },
    ],
  },
  {
    id: "king-opposition-60s",
    title: "King Opposition in 60 Seconds",
    subtitle:
      "The single most useful chess endgame concept—even if you only play casually.",
    category: "Chess",
    glyph: "!",
    glyphLabel: "Chess Lesson",
    date: "Endgame Guide",
    readTime: "2 min",
    evalScore: 3.5,
    boardSteps: [
      {
        label: "Start: Who promotes the pawn?",
        move: "Initial",
        fen: "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1",
        evalScore: 0.0,
        note: "White is up a pawn, yet the game hangs on one question: can White’s king force Black’s king out of the way? Step through the moves.",
      },
      {
        label: "Mistake: Pushing too early",
        move: "1. e6?",
        fen: "4k3/8/4PK2/8/8/8/8/8 b - - 0 1",
        evalScore: 0.0,
        arrow: { from: "e5", to: "e6" },
        note: "Pushing the pawn first lets Black step back and hold a stalemate draw—notice the eval bar stays flat at 0.0.",
      },
      {
        label: "Winning Idea: Step ahead of the pawn",
        move: "1. Kd6!",
        fen: "3k4/8/3K4/4P3/8/8/8/8 b - - 0 1",
        evalScore: 4.2,
        arrow: { from: "e6", to: "d6" },
        note: "Lead with your king! Whenever kings face each other with one square between them, the side NOT to move holds opposition—forcing the other king to blink.",
      },
      {
        label: "Outflanking to promotion",
        move: "2. e6 Ke8 3. e7!",
        fen: "4k3/4P3/3K4/8/8/8/8/8 b - - 0 3",
        evalScore: 6.5,
        arrow: { from: "e6", to: "e7" },
        note: "Once your king controls the promotion squares (d7, e7, f7), the pawn walks home cleanly. Lead with the king; push the pawn second.",
      },
    ],
    sections: [
      {
        heading: "Why opposition feels like magic",
        body: "Beginners instinctively push their passed pawn as fast as possible. In king-and-pawn endgames, that almost always leads to a draw. Because two kings can never stand adjacent, placing your king directly across from your opponent’s king forces them to give ground.",
      },
      {
        heading: "One sentence to remember forever",
        body: "Get your king in front of your pawn, and claim the square directly facing the enemy king so it’s their turn to step aside.",
        variation:
          "Bonus takeaway: In both chess and engineering, preparation (positioning your pieces) beats rushing the final push.",
      },
    ],
  },
  {
    id: "what-im-learning-now",
    title: "Notes From What I’m Learning Right Now",
    subtitle:
      "A living scratchpad of technical topics, tools, and mental models currently on my desk.",
    category: "Learning",
    glyph: "!?",
    glyphLabel: "Exploring",
    date: "Living Note",
    readTime: "2 min",
    evalScore: 0.7,
    fen: "rnbqkb1r/pp2pppp/3p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 5",
    sections: [
      {
        heading: "1. Making complex systems visually obvious",
        body: "I’ve been studying interactive explainers by folks like Bartosz Ciechanowski and Josh Comeau. A single interactive diagram you can poke for ten seconds teaches more than five paragraphs of prose.",
      },
      {
        heading: "2. Local-first & fast software craft",
        body: "I’m increasingly drawn to software that respects latency and simplicity—crisp interfaces, clean data pipelines, and tools that feel instantaneous.",
      },
      {
        heading: "3. Teaching as the sharpest test of understanding",
        body: "Every time I think I understand an algorithm, a chess endgame, or a system trade-off, trying to teach it cleanly exposes the exact gaps I glossed over. This site is my forcing function to keep learning clearly.",
      },
    ],
  },
  {
    id: "over-engineering-blunder",
    title: "The Speculative Sacrifice: Over-Engineering Too Early",
    subtitle:
      "A mistake I’ve made more than once—and the simpler habit that replaced it.",
    category: "Learning",
    glyph: "?",
    glyphLabel: "Mistake & Lesson",
    date: "Field Note",
    readTime: "2 min",
    evalScore: -1.4,
    recoveredEval: 1.8,
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5",
    sections: [
      {
        heading: "The blunder (?): Building for imaginary scale on day one",
        body: "Early on, it’s tempting to reach for flashy abstractions—five layers of indirection, premature microservices, or a plugin system for a single use case. On the chessboard, it’s the equivalent of sacrificing a knight on f7 just because it looks dramatic.",
      },
      {
        heading: "The recovery (!): Earn complexity through real friction",
        body: "Quiet, solid developing moves win far more games than speculative fireworks. Write the clearest straightforward implementation first, measure where real pain appears, and refactor once the shape of the problem reveals itself.",
        variation:
          "Rule of three: Wait until you’ve solved the same concrete pattern three times before extracting a shared framework.",
      },
    ],
  },
  {
    id: "rhythm-rest-next-ball",
    title: "Rhythm, Rest, and the Ten-Second Reset",
    subtitle:
      "On competitive drive, tennis between points, Sabbath rest, and why grace beats tilt.",
    category: "Reflections",
    glyph: "∞",
    glyphLabel: "On My Mind",
    date: "Reflection",
    readTime: "3 min",
    evalScore: 0.0,
    fen: "4r1k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
    sections: [
      {
        heading: "Avoiding tilt after a blunder",
        body: "In chess, the worst move is rarely the first blunder—it’s the angry move you play two seconds later. Tennis teaches the same discipline: you can lose a brutal rally at 30-all, fix your strings, exhale, and play the next ball clean.",
      },
      {
        heading: "Rest as trust, not laziness",
        body: "My Christian faith reframes that reset even deeper. Practicing Sabbath rest reminds me that my worth doesn’t rise or fall with a rating, a match score, or a commit graph—and that frees me to build and compete with genuine joy instead of anxiety.",
      },
      {
        heading: "Leaving room at the table",
        body: "Growing up Chinese-American taught me that the best work and conversations happen with warmth and hospitality—the quiet gesture of pouring someone tea or sharing what you learned so they don’t have to stumble over the same stone.",
      },
    ],
  },
];

export const GAMES_AND_WORK: {
  projects: ProjectItem[];
  experience: ExperienceItem[];
  skills: string[];
} = {
  projects: [
    {
      title: "D3 Force-Directed Graph Visualizer",
      opening: "React · D3.js · Ruby on Rails",
      result: "Web · Interactive",
      description:
        "Responsive force-directed graph explorer built with React, D3.js, and Rails to make complex relational structures intuitive and tactile.",
      code: "https://github.com/wmtong/d3-graph-viz",
    },
    {
      title: "FindMe",
      opening: "Swift · Firebase · Google Maps API",
      result: "iOS · App Store",
      description:
        "Real-time friend-locator iOS app with live geolocation updates and three switchable map modes built for effortless meetups.",
      code: "https://github.com/FindMeCP/FindMe",
    },
    {
      title: "Stroop",
      opening: "Swift · iOS SDK",
      result: "500+ Downloads",
      description:
        "Fast-paced reaction game built around the classic Stroop word-color interference effect, shipped to the iOS App Store.",
      code: "https://github.com/wmtong",
    },
    {
      title: "Non-Local Means Denoising",
      opening: "Python · Image Processing",
      result: "Algorithms · Research",
      description:
        "Empirical comparison of non-local means image denoising performance against traditional spatial filtering techniques.",
      code: "https://github.com/wmtong/nl-means-denoising",
    },
  ],
  experience: [
    {
      period: "Current",
      role: "Software Engineer",
      org: "Production Systems & Full-Stack Craft",
      summary:
        "Designing maintainable software, crisp developer tooling, and reliable user-facing systems.",
    },
    {
      period: "WashU",
      role: "Software Developer & CS Teaching Assistant",
      org: "Washington University in St. Louis",
      summary:
        "Built campus transportation features for WUSTL Mobile (Student Technology Services) and mentored Data Structures & Algorithms students.",
    },
    {
      period: "Cerner & Tallyfy",
      role: "Software Engineering Intern · iOS Developer",
      org: "Cerner Corporation · Tallyfy",
      summary:
        "Built React/D3 RDBMS visualizations, led first Docker/DCOS containerized deployment, and prototyped Tallyfy’s iOS app & REST API v2.",
    },
  ],
  skills: [
    "TypeScript",
    "Next.js / React",
    "Python",
    "Swift",
    "Java",
    "C++",
    "D3.js",
    "Rails",
    "Django",
    "Docker",
    "SQL",
    "Firebase",
  ],
};

export const TACTICS: TacticPuzzle[] = [
  {
    id: "back-rank",
    title: "Puzzle I · Back-Rank Mate",
    prompt: "White to move — deliver checkmate in 1.",
    fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
    solution: { from: "d1", to: "d8" },
    evalBefore: 9.0,
    evalSolved: 99,
    hint: "Black’s king has no luft behind its own pawns on f7, g7, h7. Look straight down the d-file.",
    explanation:
      "Rd8#! Clean back-rank checkmate. When an invariant is missed (giving the king breathing room), one direct move decides the game.",
  },
  {
    id: "royal-fork",
    title: "Puzzle II · The Royal Knight Fork",
    prompt: "White to move — attack both Black’s king and queen at once.",
    fen: "4k3/p4ppp/q7/3N4/8/8/PP3PPP/6K1 w - - 0 1",
    solution: { from: "d5", to: "c7" },
    evalBefore: 5.4,
    evalSolved: 8.8,
    hint: "Find the square where the knight gives check to e8 while simultaneously aiming at the queen on a6.",
    explanation:
      "Nc7+! Classic royal fork—winning the queen by force because the king must address check first.",
  },
  {
    id: "smothered-mate",
    title: "Puzzle III · Philidor’s Smothered Mate",
    prompt: "White to move — deliver checkmate in 1 with the knight.",
    fen: "6rk/6pp/8/6N1/8/8/5PPP/6K1 w - - 0 1",
    solution: { from: "g5", to: "f7" },
    evalBefore: 9.5,
    evalSolved: 99,
    hint: "Black’s rook and pawns box the king into h8. Which knight jump delivers check?",
    explanation:
      "Nf7#! Smothered mate—when your own pieces become the walls around the king, a single knight ends the game.",
  },
];
