/**
 * Heteronymous geometric mark: one accountable keeper (left solid ring) and a
 * distinct heteronym lens (offset ring) anchored by a single origin dot.
 */
export function HeteronymousMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="het-mark"
    >
      <circle cx="12.5" cy="16" r="8.5" stroke="currentColor" strokeWidth="2.2" />
      <circle
        cx="20.5"
        cy="16"
        r="8.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeDasharray="3 2.5"
        opacity="0.72"
      />
      <circle cx="16.5" cy="16" r="2.6" fill="var(--accent-primary)" />
    </svg>
  );
}
