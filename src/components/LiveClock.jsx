"use client";

import { useEffect, useState } from "react";

// Live clock + status dot in the header — small "the system is live" cue.
export default function LiveClock() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return null;
  const time = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const date = now.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return (
    <div className="hidden md:flex items-center gap-2 text-xs whitespace-nowrap">
      <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" title="System live" />
      <span className="tabular-nums font-semibold text-white/90">{time}</span>
      <span className="text-leaf-100/60">· {date}</span>
    </div>
  );
}
