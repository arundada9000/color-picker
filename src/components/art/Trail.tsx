/** A brush that crosses the gap between two sections as you scroll, and leaves
 *  its stroke behind. Without scroll timelines the stroke is simply there. */

const PATHS = [
  "M-40 60C160 10 260 150 430 118S620 8 760 44s130 104 270 84 150-66 230-60",
  "M1240 40C1060 20 1010 132 850 120S640 30 500 60s-90 92-230 84S90 60-40 96",
  "M-40 110c150 40 230-90 380-74s120 110 280 96S860 20 990 40s140 90 260 60",
];
export function Trail({ n = 0 }: { n?: 0 | 1 | 2 }) {
  const d = PATHS[n];
  return (
    <div className="trail" aria-hidden>
      <svg viewBox="0 0 1200 170">
        <path className="trail-wet" d={d} pathLength="1" />
        <path className="trail-hair" d={d} pathLength="1" transform="translate(0 -7)" />
        <path className="trail-hair" d={d} pathLength="1" transform="translate(0 6)" />
        <g className="trail-brush" style={{ offsetPath: `path("${d}")` }}>
          <path d="M14-34 74-132l14 9-58 98z" fill="var(--ink)" />
          <path d="m4-20 10-14 16 9-7 16z" fill="#b9b9b9" stroke="rgb(0 0 0 / .35)" />
          <path d="M-10 14C-10-6-6-16 4-21l19 11C20 2 10 12-10 14z" fill="var(--paint)" stroke="rgb(0 0 0 / .35)" />
        </g>
      </svg>
    </div>
  );
}
