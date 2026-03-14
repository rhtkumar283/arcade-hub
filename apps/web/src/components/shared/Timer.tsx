"use client";

import { useEffect, useState, useCallback } from "react";
import { formatDuration } from "@/lib/utils";

interface TimerProps {
  running: boolean;
  onTick?: (seconds: number) => void;
  className?: string;
}

export function Timer({ running, onTick, className }: TimerProps) {
  const [seconds, setSeconds] = useState(0);

  const tick = useCallback(() => {
    setSeconds((s) => {
      const next = s + 1;
      onTick?.(next);
      return next;
    });
  }, [onTick]);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [running, tick]);

  return (
    <span className={className} aria-label={`Timer: ${formatDuration(seconds)}`}>
      {formatDuration(seconds)}
    </span>
  );
}
