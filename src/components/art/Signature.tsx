/** The developer's name in one stroke of the brush. */
export const SIGNATURE = "M118 118C92 92 52 112 52 150s44 46 64 14c8-14 6-34 4-46-4 30-2 62 18 62 24 0 28-36 30-64 8 20 20 16 36 2-16 22-20 46-16 64 4 10 20 0 26-16 8-20 10-36 10-50-6 34-6 66 20 66 26 0 34-38 36-68-4 28-4 52 2 70 2-40 16-68 38-68 26 0 20 36 20 52 0 20 18 20 34 2";

export const Signature = ({ className = "" }: { className?: string }) => (
  <svg viewBox="40 94 346 104" className={`signature ${className}`} aria-hidden>
    <path d={SIGNATURE} pathLength="1" />
  </svg>
);
