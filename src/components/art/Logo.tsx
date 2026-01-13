/** A half pan seen from above, with the dip a brush has worn into the paint. */
export function Logo({ className = "logo" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#f6f6f6" />
      <rect x="7" y="7" width="34" height="34" rx="8" fill="#c9c9c9" />
      <path className="wet" fill="#d6246e" d="M15 7h18a8 8 0 0 1 8 8v8.500c-5 5.500-9.500 1.500-15 5.500S16 37 7 32.500V15a8 8 0 0 1 8-8z" />
      <path d="M13 12.500c2-2 5-2 9-2" stroke="#fff" strokeOpacity=".65" strokeWidth="2.600" strokeLinecap="round" fill="none" />
    </svg>
  );
}
