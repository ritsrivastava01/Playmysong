"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { fretNote } from "../../lib/music/notes";
import { playGuitarNote } from "../../lib/audio/guitar-synth";

type Step = { stringIndex: number; fret: number; beats: number } | { rest: true; beats: number };

const arrangements: Record<string, { tempo: number; steps: Step[] }> = {
  "happy-birthday": {
    tempo: 88,
    steps: [
      { stringIndex: 2, fret: 0, beats: 0.5 }, { stringIndex: 2, fret: 0, beats: 0.5 },
      { stringIndex: 2, fret: 2, beats: 1 }, { stringIndex: 2, fret: 0, beats: 1 },
      { stringIndex: 2, fret: 5, beats: 1 }, { stringIndex: 2, fret: 4, beats: 2 },
      { stringIndex: 2, fret: 0, beats: 0.5 }, { stringIndex: 2, fret: 0, beats: 0.5 },
      { stringIndex: 2, fret: 2, beats: 1 }, { stringIndex: 2, fret: 0, beats: 1 },
      { stringIndex: 2, fret: 7, beats: 1 }, { stringIndex: 2, fret: 5, beats: 2 },
      { stringIndex: 2, fret: 0, beats: 0.5 }, { stringIndex: 2, fret: 0, beats: 0.5 },
      { stringIndex: 2, fret: 0, beats: 1 }, { stringIndex: 2, fret: 9, beats: 1 },
      { stringIndex: 2, fret: 5, beats: 1 }, { stringIndex: 2, fret: 4, beats: 1 },
      { stringIndex: 2, fret: 2, beats: 2 }, { stringIndex: 2, fret: 10, beats: 0.5 },
      { stringIndex: 2, fret: 10, beats: 0.5 }, { stringIndex: 2, fret: 9, beats: 1 },
      { stringIndex: 2, fret: 5, beats: 1 }, { stringIndex: 2, fret: 7, beats: 1 },
      { stringIndex: 2, fret: 5, beats: 2 }, { rest: true, beats: 1 },
    ],
  },
  "open-string-warmup": {
    tempo: 72,
    steps: [
      { stringIndex: 3, fret: 0, beats: 1 }, { stringIndex: 3, fret: 2, beats: 1 },
      { stringIndex: 3, fret: 3, beats: 1 }, { stringIndex: 3, fret: 5, beats: 2 },
      { rest: true, beats: 1 }, { stringIndex: 3, fret: 5, beats: 1 },
      { stringIndex: 3, fret: 3, beats: 1 }, { stringIndex: 3, fret: 2, beats: 1 },
      { stringIndex: 3, fret: 0, beats: 2 },
    ],
  },
};

const stringLabels = ["E", "A", "D", "G", "B", "e"];
const MAX_FRET = 12;
const FRET_CELL_WIDTH = 56;

export function SongPlayer({ songId }: { songId: string }) {
  const arrangement = arrangements[songId];
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<number | null>(null);
  const cursor = useRef(0);
  const cancelled = useRef(false);
  const fretboardRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    return () => {
      cancelled.current = true;
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const currentStep = arrangement && active >= 0 ? arrangement.steps[active] : null;
  const currentNote = currentStep && !("rest" in currentStep) ? currentStep : null;
  const firstNote = arrangement?.steps.find(
    (step): step is Exclude<Step, { rest: true }> => !("rest" in step),
  );
  const stringIndex = currentNote?.stringIndex ?? firstNote?.stringIndex ?? 0;
  const activeFret = currentNote?.fret ?? null;
  const usedFrets = arrangement
    ? Array.from(
        new Set(
          arrangement.steps
            .filter((step): step is Exclude<Step, { rest: true }> => !("rest" in step))
            .map((step) => step.fret),
        ),
      )
    : [];

  useEffect(() => {
    if (activeFret === null) return;
    const container = fretboardRef.current;
    const marker = markerRefs.current[activeFret];
    if (!container || !marker) return;

    const targetLeft = marker.offsetLeft - container.clientWidth / 2 + marker.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeFret]);

  if (!arrangement) {
    return (
      <div className="rounded-xl border border-white/[.07] bg-[#191b18] p-4 text-xs leading-5 text-[#b9a77d]">
        This song's beginner fret arrangement is still being verified. It will appear here when ready.
      </div>
    );
  }

  const stop = () => {
    cancelled.current = true;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setPlaying(false);
  };

  const start = (from = 0) => {
    cancelled.current = false;
    setPlaying(true);
    setFinished(false);
    setError("");
    cursor.current = from;

    const playNext = async () => {
      if (cancelled.current) return;
      const index = cursor.current;
      if (index >= arrangement.steps.length) {
        setPlaying(false);
        setFinished(true);
        setActive(-1);
        return;
      }

      const step = arrangement.steps[index];
      const durationMs = step.beats * 60000 / arrangement.tempo;
      setActive(index);

      if (!("rest" in step)) {
        try {
          await playGuitarNote(
            fretNote(step.stringIndex, step.fret).midi,
            "acoustic",
            0.22,
            Math.max(0.16, durationMs / 1000 * 0.9),
          );
        } catch {
          setError("Sound could not start. Tap Play again.");
          setPlaying(false);
          return;
        }
      }

      if (cancelled.current) return;
      timer.current = window.setTimeout(() => {
        cursor.current = index + 1;
        void playNext();
      }, durationMs);
    };

    void playNext();
  };

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-white/[.08] bg-[#11130f]/90 p-3 sm:p-4">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#c8f169]/40 bg-[#c8f169]/10 text-sm font-bold text-[#c8f169]">
          {stringLabels[stringIndex]}
        </span>

        <div
          ref={fretboardRef}
          className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label={`Frets on the ${stringLabels[stringIndex]} string`}
        >
          <div className="relative flex h-14 items-center" style={{ width: `${(MAX_FRET + 1) * FRET_CELL_WIDTH}px` }}>
            <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#9a9d8f]/70" />
            {Array.from({ length: MAX_FRET + 1 }, (_, fret) => {
              const isUsed = usedFrets.includes(fret);
              const isActive = activeFret === fret;
              return (
                <div
                  key={fret}
                  ref={(element) => {
                    if (isUsed) markerRefs.current[fret] = element;
                  }}
                  className="relative z-10 grid h-14 shrink-0 place-items-center"
                  style={{ width: FRET_CELL_WIDTH }}
                >
                  {isUsed && (
                    <span
                      className={`grid h-9 w-9 place-items-center rounded-full border text-xs font-bold transition-colors duration-150 ${
                        isActive
                          ? "border-[#c8f169] bg-[#c8f169] text-[#15190e] shadow-[0_0_16px_rgba(200,241,105,.38)]"
                          : "border-white/25 bg-[#252920] text-[#d5d9ce]"
                      }`}
                    >
                      {fret === 0 ? "○" : fret}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={() => {
            stop();
            setActive(-1);
            setFinished(false);
            start(0);
          }}
          aria-label="Restart song"
          className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-[#aeb3a5] transition hover:bg-white/10"
        >
          <RotateCcw size={17} />
        </button>
        <button
          type="button"
          onClick={() => (playing ? stop() : start(finished ? 0 : Math.max(0, active)))}
          aria-label={playing ? "Pause playback" : "Start playback"}
          className="grid h-12 w-12 place-items-center rounded-full bg-[#c8f169] text-[#15190e] shadow-[0_0_16px_rgba(200,241,105,.2)] transition hover:brightness-110"
        >
          {playing ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}
        </button>
      </div>

      {error && <p role="alert" className="mt-3 text-center text-xs text-amber-300">{error}</p>}
      {finished && <p className="mt-3 text-center text-xs text-[#aeb3a5]">Song complete</p>}
    </section>
  );
}
