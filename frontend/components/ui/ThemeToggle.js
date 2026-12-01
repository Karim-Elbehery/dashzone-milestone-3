"use client";

import { useSyncExternalStore } from "react";
import Icon from "@/components/partner/Icon";

function readTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(callback) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function applyTheme(next) {
  const root = document.documentElement;
  root.dataset.theme = next;
  try {
    localStorage.setItem("dz-theme", next);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
}

// Switches between the light and dark theme. Where the browser supports View Transitions the
// new theme opens as a circle from the button; otherwise the colours change at once.
export default function ThemeToggle({ className = "", label = false }) {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light");
  const next = theme === "dark" ? "light" : "dark";

  function handleClick(event) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced) {
      applyTheme(next);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 560,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
  }

  const text = next === "dark" ? "Switch to dark theme" : "Switch to light theme";

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      aria-label={label ? undefined : text}
      title={text}
      data-theme-toggle=""
    >
      <span className="dz-theme-icons" aria-hidden="true">
        <Icon name="sun" size={18} className="dz-theme-sun" />
        <Icon name="moon" size={18} className="dz-theme-moon" />
      </span>
      {label && <span>{theme === "dark" ? "Light theme" : "Dark theme"}</span>}
    </button>
  );
}
