"use client";

type Props = {
  /** Guitar string label, e.g. E, A, D, G, B or e. */
  string: string;
  /** Fret positions to show on mobile and highlight on desktop. */
  highlightedFrets: number[];
  /** Index of the currently active item in highlightedFrets (for playback). */
  activeIndex?: number;
  /** Highest fret displayed on desktop. Defaults to 12. */
  maxFret?: number;
};

export function SingleStringFretboard({
  string,
  highlightedFrets,
  activeIndex = -1,
  maxFret = 12,
}: Props) {
  const activeFret = activeIndex >= 0 ? highlightedFrets[activeIndex] : undefined;
  const mobileFrets = highlightedFrets;

  const renderFret = (fret: number, key: string | number, active: boolean, highlighted = false) => (
    <span
      key={key}
      aria-label={`${string} string, fret ${fret}${active ? ", active note" : ""}`}
      className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[10px] font-bold transition-colors duration-150 ${
        active
          ? "border-[#c8f169] bg-[#c8f169] text-[#15190e] shadow-[0_0_12px_rgba(200,241,105,.38)]"
          : highlighted
            ? "border-[#c8f169]/70 bg-[#c8f169]/15 text-[#c8f169]"
            : "border-white/25 bg-[#252920] text-[#d5d9ce]"
      }`}
    >
      {fret === 0 ? "○" : fret}
    </span>
  );

  return (
    <div className="flex min-w-0 items-center gap-2" aria-label={`${string} string fretboard`}>
      <span className="w-6 shrink-0 text-center text-xs font-bold text-[#c8f169]">{string}</span>

      {/* Mobile: only the requested fret positions, with no horizontal scrolling. */}
      <div className="relative flex min-w-0 flex-1 items-center justify-around gap-1 md:hidden">
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[#9a9d8f]/70" />
        {mobileFrets.map((fret, index) => renderFret(fret, index, index === activeIndex))}
      </div>

      {/* Desktop: the complete fret range; requested positions are highlighted. */}
      <div className="relative hidden min-w-0 flex-1 items-center justify-around gap-1 md:flex">
        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[#9a9d8f]/70" />
        {Array.from({ length: maxFret + 1 }, (_, fret) =>
          renderFret(fret, fret, fret === activeFret, highlightedFrets.includes(fret)),
        )}
      </div>
    </div>
  );
}
