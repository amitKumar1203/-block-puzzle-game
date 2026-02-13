"use client";

import { useCallback, useRef } from "react";

function useBeep() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) ctxRef.current = new AudioContext();
    return ctxRef.current;
  }, []);

  return useCallback(
    (frequency: number, durationMs: number, type: "sine" | "square" = "sine") => {
      const ctx = getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = frequency;
      osc.type = type;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + durationMs / 1000);
    },
    [getCtx]
  );
}

export function useGameSounds() {
  const beep = useBeep();

  const playPlace = useCallback(() => {
    beep(320, 40, "sine");
  }, [beep]);

  const playRotate = useCallback(() => {
    beep(440, 30, "sine");
  }, [beep]);

  const playClear = useCallback((lines: number) => {
    const base = 523;
    for (let i = 0; i < Math.min(lines, 5); i++) {
      setTimeout(() => beep(base + i * 120, 60, "sine"), i * 50);
    }
  }, [beep]);

  const playGameOver = useCallback(() => {
    beep(200, 150, "sine");
    setTimeout(() => beep(180, 200, "sine"), 180);
    setTimeout(() => beep(160, 300, "sine"), 400);
  }, [beep]);

  return { playPlace, playRotate, playClear, playGameOver };
}
