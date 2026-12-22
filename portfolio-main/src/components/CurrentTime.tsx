"use client";

import { portfolio } from "~/portfolio.config";
import { useEffect, useState } from "react";

function TwoDots() {
  return (
    <div className="mx-0.5 sm:mx-1 flex flex-col gap-2 -translate-x-[2px] sm:-translate-x-[3px]">
      <div className="w-[2px] h-[2px] bg-zinc-400 dark:bg-zinc-500"></div>
      <div className="w-[2px] h-[2px] bg-zinc-400 dark:bg-zinc-500"></div>
    </div>
  );
}

export function CurrentTime() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setTime(new Date()), 0);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => {
      window.clearTimeout(initialTimer);
      clearInterval(timer);
    };
  }, []);

  if (!time) {
    return (
      <div className="flex items-center opacity-0">
        <div
          className="text-[18px] sm:text-[21px] tracking-[0.15em] text-zinc-900 dark:text-white"
          style={{ fontFamily: "var(--font-doto), monospace", fontWeight: 700 }}
        >
          00.00.00
        </div>
      </div>
    );
  }

  const [hours, minutes, seconds] = time.toLocaleTimeString("en-GB", {
    timeZone: portfolio.timeZone, hourCycle: "h23"
  }).split(":");

  return (
    <div className="flex items-center h-[24px]">
      <div
        className="text-[18px] sm:text-[21px] tracking-[0.15em] flex items-center text-zinc-900 dark:text-white h-full"
        style={{ fontFamily: "var(--font-doto), monospace", fontWeight: 700 }}
      >
        <span>{hours}</span>
        <TwoDots />
        <span>{minutes}</span>
        <TwoDots />
        <span>{seconds}</span>
      </div>
    </div>
  );
}
