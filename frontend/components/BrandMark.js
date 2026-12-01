// The DashZone mark: a delivery route from a pickup dot to a drop-off ring, drawn flat in one
// colour. It takes the ember accent by default; `tone="plain"` draws it in currentColor.
export default function BrandMark({ size = 20, className = "", tone = "accent" }) {
  const color = tone === "plain" ? "currentColor" : "var(--action)";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ flex: "none", color }}
    >
      <path
        d="M5 18.5c0-3 2.2-4.6 5-4.6h3.6c2.8 0 5-1.7 5-4.6"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="5" cy="18.5" r="2.4" fill="currentColor" />
      <circle cx="18.6" cy="6.6" r="3" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}
