"use client";

import confetti from "canvas-confetti";

function isNarrowScreen(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 480;
}

export function fireConfetti(linesCleared: number) {
  const fullCount = Math.min(linesCleared * 25, 120);
  const count = isNarrowScreen() ? Math.min(fullCount, 40) : fullCount;
  const defaults = { origin: { y: 0.7 }, spread: 100, startVelocity: 35 };
  confetti({
    ...defaults,
    particleCount: count,
    colors: ["#f59e0b", "#fbbf24", "#fcd34d", "#fde68a", "#fef3c7"],
  });
  if (!isNarrowScreen()) {
    confetti({
      ...defaults,
      particleCount: count * 0.6,
      scalar: 0.8,
      spread: 120,
    });
  }
}

export function fireGameOverConfetti() {
  const count = isNarrowScreen() ? 25 : 60;
  confetti({
    particleCount: count,
    spread: 70,
    origin: { y: 0.6 },
    colors: ["#94a3b8", "#64748b", "#475569"],
  });
}
