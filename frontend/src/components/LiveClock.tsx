"use client";

import { useEffect, useState } from "react";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function format(date: Date): string {
  const month = MONTHS[date.getMonth()];
  const day = String(date.getDate()).padStart(2, "0");
  const year = date.getFullYear();

  let hours = date.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;

  const hh = String(hours).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");

  return `${month} ${day}, ${year} | ${hh}:${mm}:${ss} ${ampm}`;
}

/** Client-only ticking clock. Renders nothing until mounted to avoid a
 * server/client markup mismatch (the server has no notion of "now"). */
export default function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    // Defer the first tick instead of calling setState synchronously in the
    // effect body — this keeps the update inside an async callback, which is
    // the pattern react-hooks/set-state-in-effect expects for external
    // (non-React) sources of truth like a clock.
    const timeoutId = setTimeout(tick, 0);
    const intervalId = setInterval(tick, 1000);
    return () => {
      clearTimeout(timeoutId);
      clearInterval(intervalId);
    };
  }, []);

  return (
    <p className="text-sm font-bold tracking-wide text-white">
      {now ? format(now) : " "}
    </p>
  );
}
