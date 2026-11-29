export default function BrandMark({ size = 28, className = "" }) {
  const glyph = Math.round(size * 0.64);

  return (
    <span
      aria-hidden="true"
      className={className}
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flex: "none",
      }}
    >
      <svg
        width={glyph}
        height={glyph}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4.6 16.4 9.1 9.4l3.2 3.5L19.4 6.8"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="4.6" cy="16.4" r="1.7" fill="currentColor" />
        <circle cx="19.4" cy="6.8" r="1.7" fill="currentColor" />
      </svg>
    </span>
  );
}
