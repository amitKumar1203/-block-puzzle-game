"use client";

import { motion } from "framer-motion";

type GameOverProps = {
  score: number;
  onRestart: () => void;
};

export function GameOver({ score, onRestart }: GameOverProps) {
  return (
    <motion.div
      className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-slate-900/95 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="flex max-w-[min(20rem,92vw)] flex-col items-center gap-3 rounded-2xl bg-slate-700 p-4 shadow-2xl ring-2 ring-violet-400/50 max-[380px]:gap-2 max-[380px]:p-3 max-[380px]:max-w-[95vw] sm:gap-6 sm:p-8"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25, delay: 0.05 }}
      >
        <h2 className="text-lg font-bold text-white max-[380px]:text-base sm:text-2xl">Game Over</h2>
        <p className="text-sm text-slate-300 max-[380px]:text-xs sm:text-lg">Final score</p>
        <motion.p
          className="text-2xl font-bold text-violet-300 max-[380px]:text-xl sm:text-4xl"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.15 }}
        >
          {score}
        </motion.p>
        <motion.button
          type="button"
          onClick={onRestart}
          className="min-h-[44px] touch-manipulation rounded-xl bg-violet-400 px-6 py-2.5 font-semibold text-white hover:bg-violet-300 active:bg-violet-300 max-[380px]:px-4 max-[380px]:py-2"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
        >
          Play Again
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
