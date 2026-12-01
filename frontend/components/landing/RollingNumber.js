"use client";

import { useEffect, useRef, useState } from "react";
import s from "@/app/landing.module.css";

/* Odometer count: each digit is a column of 0-9 that rolls to its value once the number
   scrolls into view. Under reduced motion the final value shows at once. */
export default function RollingNumber({ value, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  const digits = String(value).split("");

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      void Promise.resolve().then(() => setShown(true));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={ref} className={s.roll} data-shown={shown ? "" : undefined}>
      <span className="dz-sr">{`${prefix}${value}${suffix}`}</span>
      <span aria-hidden="true" className={s.rollInner}>
        {prefix && <span className={s.rollAffix}>{prefix}</span>}
        {digits.map((digit, index) =>
          /\d/.test(digit) ? (
            <span
              key={index}
              className={s.rollDigit}
              style={{ "--n": Number(digit), "--i": index }}
            >
              <span>
                {Array.from({ length: 10 }, (_, n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={index}>{digit}</span>
          ),
        )}
        {suffix && <span className={s.rollAffix}>{suffix}</span>}
      </span>
    </span>
  );
}
