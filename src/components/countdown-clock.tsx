"use client";

import { useEffect, useState } from "react";

type CountdownClockProps = {
  target: string | null;
};

export function CountdownClock({ target }: CountdownClockProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  if (!target) {
    return <span className="font-mono text-4xl font-semibold sm:text-6xl">--:--:--</span>;
  }

  const delta = Math.max(0, new Date(target).getTime() - now);
  const totalSeconds = Math.floor(delta / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const prefix = days > 0 ? `${String(days).padStart(2, "0")}:` : "";

  return (
    <span className="timer-shadow font-mono text-[3.1rem] font-bold tracking-[-0.12em] text-bay-text sm:text-[4.4rem]">
      {prefix}
      {String(hours).padStart(2, "0")}:{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
    </span>
  );
}
