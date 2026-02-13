"use client";

import { motion } from "framer-motion";

type GameStatsProps = {
  score: number;
  level: number;
  linesCleared: number;
};

function AnimatedStat({ value }: { value: number }) {
  return (
    <motion.span
      key={value}
      initial={{ scale: 1.25 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
    >
      {value}
    </motion.span>
  );
}

export function GameStats({ score, level, linesCleared }: GameStatsProps) {
  return (
    <motion.div
      className="flex gap-2 rounded-xl bg-slate-800/80 px-3 py-2 text-slate-200 shadow-lg ring-1 ring-slate-600/50 max-[380px]:gap-2 max-[380px]:px-2 max-[380px]:py-1.5 sm:gap-6 sm:px-6 sm:py-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.05 }}
    >
      <div className="text-center">
        <p className="font-medium uppercase tracking-wider text-slate-500" style={{ fontSize: "0.75rem" }}>Score</p>
        <p className="font-bold tabular-nums text-amber-400" style={{ fontSize: "1.5rem" }}>
          <AnimatedStat value={score} />
        </p>
      </div>
      <div className="text-center">
        <p className="font-medium uppercase tracking-wider text-slate-500" style={{ fontSize: "0.75rem" }}>Level</p>
        <p className="font-bold tabular-nums text-white" style={{ fontSize: "1.5rem" }}>
          <AnimatedStat value={level} />
        </p>
      </div>
      <div className="text-center">
        <p className="font-medium uppercase tracking-wider text-slate-500" style={{ fontSize: "0.75rem" }}>Lines</p>
        <p className="font-bold tabular-nums text-emerald-400" style={{ fontSize: "1.5rem" }}>
          <AnimatedStat value={linesCleared} />
        </p>
      </div>
    </motion.div>
  );
}
