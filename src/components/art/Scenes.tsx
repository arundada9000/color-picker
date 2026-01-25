/** Small drawn scenes for the pages where something is missing or broken. */

export const DryJar = () => (
  <svg viewBox="0 0 240 230" width="250" className="dry-jar" aria-hidden>
    <ellipse cx="120" cy="212" rx="74" ry="9" fill="rgb(0 0 0 / .14)" />
    <g className="dry-brush"><path d="M112 150 168 12l10 4-52 140z" fill="#222" stroke="#fff" strokeWidth="1.500" /><path d="m106 158 6-10 16 6-4 12z" fill="#b9b9b9" /><path d="M96 190c0-16 2-26 10-32l18 8c-2 12-12 20-28 24z" fill="var(--paint)" /></g>
    <path d="M52 62h136l-12 134a14 14 0 0 1-14 12H78a14 14 0 0 1-14-12z" fill="#fff" fillOpacity=".3" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" />
    <path d="M74 84l8 84" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".8" />
    <path className="last-drop" d="M150 196c0-7 5-12 7-17 2 5 7 10 7 17a7 7 0 0 1-14 0z" fill="var(--paint)" />
  </svg>
);

export const Spill = () => (
  <svg viewBox="0 0 320 210" width="320" className="spill" aria-hidden>
    <path className="spill-pool" d="M70 150c-30 20-20 46 30 46h130c60 0 62-34 30-46-20-8-14-26-44-30-34-4-30 14-60 10s-52 2-86 20z" fill="var(--paint)" />
    <g className="spill-glass"><path d="M118 150 92 60a16 16 0 0 1 12-20l62-16a16 16 0 0 1 20 12l22 88z" fill="var(--rim)" stroke="var(--ink)" strokeWidth="3" /><ellipse cx="163" cy="138" rx="47" ry="15" transform="rotate(-15 163 138)" fill="var(--paint)" stroke="var(--ink)" strokeWidth="3" /></g>
  </svg>
);
