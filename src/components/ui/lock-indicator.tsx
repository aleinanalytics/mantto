"use client";

import { Lock, Unlock } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { differenceInSeconds } from "date-fns";

interface LockIndicatorProps {
  isLocked: boolean;
  lockAt: string | Date;
}

export default function LockIndicator({ isLocked, lockAt }: LockIndicatorProps) {
  const lockDate = useMemo(
    () => (typeof lockAt === "string" ? new Date(lockAt) : lockAt),
    [lockAt]
  );
  const [secondsLeft, setSecondsLeft] = useState(
    Math.max(0, differenceInSeconds(lockDate, new Date()))
  );

  useEffect(() => {
    if (isLocked || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, differenceInSeconds(lockDate, new Date()));
      setSecondsLeft(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [isLocked, lockDate, secondsLeft]);

  const effectiveLocked = isLocked || secondsLeft <= 0;

  if (effectiveLocked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
        style={{ background: "rgba(255,69,58,0.15)", color: "#FF453A" }}>
        <Lock size={10} />
        Bloqueado
      </span>
    );
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ background: "rgba(255,214,10,0.12)", color: "#FFD60A" }}>
      <Unlock size={10} />
      {minutes}:{seconds.toString().padStart(2, "0")}
    </span>
  );
}
