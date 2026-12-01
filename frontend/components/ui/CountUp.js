"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";

const roundNumber = (value) => formatNumber(Math.round(value));

// A figure that counts to its value when it first shows and tweens when the value changes.
// The last frame is always the exact value, and under reduced motion it jumps straight there.
export default function CountUp({ value, format = roundNumber, duration = 900 }) {
  const target = Number(value);
  const valid = value != null && value !== "" && Number.isFinite(target);
  const [current, setCurrent] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (!valid) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = from.current;
    let frame = 0;
    let startedAt = null;

    const step = (time) => {
      if (startedAt == null) startedAt = time;
      const progress = reduce ? 1 : Math.min(1, (time - startedAt) / duration);
      const eased = 1 - (1 - progress) ** 4;
      const next = progress === 1 ? target : start + (target - start) * eased;
      from.current = next;
      setCurrent(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, valid, duration]);

  if (!valid) return <>{value == null || value === "" ? "—" : String(value)}</>;
  return <span className="dz-count">{format(current)}</span>;
}
