// The DashZone mark: a delivery route from a pickup dot to a drop-off ring, on a cobalt tile.
// `tone="plain"` draws only the route in currentColor (for use on a coloured ground).
export default function BrandMark({ size = 28, className = "", tone = "tile" }) {
  const plain = tone === "plain";

  return (
    <span
      aria-hidden="true"
      className={className}
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        flex: "none",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        {!plain && (
          <>
            <rect width="32" height="32" rx="9" fill="#1f2de6" />
            <rect x="0.5" y="0.5" width="31" height="15.5" rx="8.5" fill="#ffffff" fillOpacity="0.07" />
          </>
        )}
        <path
          d="M9 22.5c0-3.2 2.4-5 5.4-5h3.2c3 0 5.4-1.8 5.4-5"
          stroke={plain ? "currentColor" : "#ffffff"}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="9" cy="22.5" r="2.3" fill={plain ? "currentColor" : "#ffffff"} />
        <circle
          cx="23"
          cy="11"
          r="3.1"
          stroke={plain ? "currentColor" : "#ffffff"}
          strokeWidth="2"
          fill={plain ? "none" : "#1f2de6"}
        />
      </svg>
    </span>
  );
}
