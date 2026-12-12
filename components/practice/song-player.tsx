"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { fretNote } from "../../lib/music/notes";
import { playGuitarNote } from "../../lib/audio/guitar-synth";

type Step = { stringIndex: number; fret: number; beats: number } | { rest: true; beats: number };

const arrangements: Record<string, { tempo: number; steps: Step[] }> = {
  "happy-birthday": {
    tempo: 88,
    // Simplified beginner melody on the high-e string, in G major.
    steps: [
      { stringIndex: 5, fret: 10, beats: 0.5 }, { stringIndex: 5, fret: 10, beats: 0.5 },
      { stringIndex: 5, fret: 12, beats: 1 }, { stringIndex: 5, fret: 10, beats: 1 },
      { stringIndex: 5, fret: 3, beats: 1 }, { stringIndex: 5, fret: 2, beats: 2 },
      { stringIndex: 5, fret: 10, beats: 0.5 }, { stringIndex: 5, fret: 10, beats: 0.5 },
      { stringIndex: 5, fret: 12, beats: 1 }, { stringIndex: 5, fret: 10, beats: 1 },
      { stringIndex: 5, fret: 5, beats: 1 }, { stringIndex: 5, fret: 3, beats: 2 },
      { stringIndex: 5, fret: 10, beats: 0.5 }, { stringIndex: 5, fret: 10, beats: 0.5 },
      { stringIndex: 5, fret: 10, beats: 1 }, { stringIndex: 5, fret: 7, beats: 1 },
      { stringIndex: 5, fret: 3, beats: 1 }, { stringIndex: 5, fret: 2, beats: 1 },
      { stringIndex: 5, fret: 12, beats: 2 },
      { stringIndex: 5, fret: 8, beats: 0.5 }, { stringIndex: 5, fret: 8, beats: 0.5 },
      { stringIndex: 5, fret: 7, beats: 1 }, { stringIndex: 5, fret: 3, beats: 1 },
      { stringIndex: 5, fret: 5, beats: 1 }, { stringIndex: 5, fret: 3, beats: 2 },
      { rest: true, beats: 1 },
    ],
  },
  "open-string-warmup": {
    tempo: 72,
    steps: [
      { stringIndex: 3, fret: 0, beats: 1 }, { stringIndex: 3, fret: 2, beats: 1 },
      { stringIndex: 3, fret: 3, beats: 1 }, { stringIndex: 3, fret: 5, beats: 2 },
      { rest: true, beats: 1 },
      { stringIndex: 3, fret: 5, beats: 1 }, { stringIndex: 3, fret: 3, beats: 1 },
      { stringIndex: 3, fret: 2, beats: 1 }, { stringIndex: 3, fret: 0, beats: 2 },
    ],
  },
};

const stringNames = ["Low E", "A", "D", "G", "B", "High e"];
const beatLabel = (beats: number) => beats === 0.5 ? "½ beat" : beats === 1 ? "1 beat" : beats === 2 ? "2 beats" : `${beats} beats`;

export function SongPlayer({ songId }: { songId: string }) {
  const arrangement = arrangements[songId];
  const [tempo, setTempo] = useState(arrangement?.tempo ?? 88);
  const [activeStep, setActiveStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<number | null>(null);
  const cursor = useRef(0);
  const cancelled = useRef(false);

  useEffect(() => () => {
    cancelled.current = true;
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  if (!arrangement) {
    return <div className="mt-3 rounded-xl border border-white/[.07] bg-[#11130f]/70 p-3 text-xs leading-5 text-[#b9a77d]">Sample playback will appear after this beginner fret arrangement is verified.</div>;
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
    const runStep = async () => {
      if (cancelled.current) return;
      const index = cursor.current;
      if (index >= arrangement.steps.length) {
        setPlaying(false);
        setFinished(true);
        setActiveStep(-1);
        return;
      }
      const step = arrangement.steps[index];
      setActiveStep(index);
      if (!("rest" in step)) {
        try {
          await playGuitarNote(fretNote(step.stringIndex, step.fret).midi, "acoustic");
        } catch {
          setError("Sound could not start. Tap Play again and allow audio for this site.");
          setPlaying(false);
          return;
        }
      }
      if (cancelled.current) return;
      const duration = step.beats * 60000 / tempo;
      timer.current = window.setTimeout(() => {
        cursor.current = index + 1;
        void runStep();
      }, duration);
    };
    void runStep();
  };

  const current = activeStep >= 0 ? arrangement.steps[activeStep] : null;
  const currentString = current && !("rest" in current) ? current.stringIndex : 5;
  const currentFret = current && !("rest" in current) ? current.fret : null;

  return (
    <div className="mt-3 rounded-xl border border-white/[.08] bg-[#11130f]/75 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-xs font-semibold text-[#e8ebdf]">Listen & play along</p><p className="mt-1 text-[10px] text-[#858b7e]">Simplified beginner melody · {stringNames[arrangement.steps.find((s) => !("rest" in s)) && !("rest" in arrangement.steps[0]) ? (arrangement.steps[0] as {stringIndex:number}).stringIndex : 5]}</p></div>
        <span className="rounded-full bg-[#c8f169]/10 px-2.5 py-1 text-[10px] font-semibold text-[#c8f169]">{tempo} BPM</span>
      </div>

      <div className="mt-3">
        <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-[#858b7e]">Rhythm · follow from left to right</p>
        <div className="flex gap-1.5 overflow-x-auto pb-2">
          {arrangement.steps.map((step, index) => <span key={index} className={`shrink-0 rounded-lg px-2 py-1.5 text-[10px] font-semibold ${activeStep === index ? "bg-[#c8f169] text-[#15190e]" : "bg-white/[.06] text-[#aeb3a5]"}`}>{("rest" in step) ? "Rest" : beatLabel(step.beats)}</span>)}
        </div>
      </div>

      <div className="mt-2 rounded-lg bg-[#1a1d17] p-3">
        <div className="mb-2 flex items-center justify-between"><span className="text-[11px] font-semibold text-[#c8f169]">{stringNames[currentString]} string</span><span className="text-[10px] text-[#858b7e]">{currentFret === null ? (playing ? "Pause" : finished ? "Completed" : "Ready") : `Fret ${currentFret}`}</span></div>
        <div className="grid grid-cols-13 gap-1">
          {Array.from({ length: 13 }, (_, fret) => <div key={fret} className={`grid h-9 min-w-0 place-items-center rounded-md border text-xs font-bold ${currentFret === fret ? "border-[#c8f169] bg-[#c8f169] text-[#15190e] shadow-[0_0_14px_rgba(200,241,105,.25)]" : "border-white/[.07] bg-white/[.035] text-[#969b91]"}`}>{fret}</div>)}
        </div>
        <p className="mt-2 text-[10px] text-[#777d70]">0 = open string · Yellow number = current fret</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button onClick={() => playing ? stop() : start(finished ? 0 : Math.max(0, activeStep))} className="inline-flex items-center gap-2 rounded-full bg-[#c8f169] px-4 py-2.5 text-xs font-bold text-[#15190e]">{playing ? <Pause size={14}/> : <Play size={14} fill="currentColor"/>}{playing ? "Pause" : finished ? "Play again" : "Play sample"}</button>
          <button onClick={() => { stop(); setActiveStep(-1); setFinished(false); start(0); }} className="rounded-full border border-white/10 p-2.5 text-[#aeb3a5]" aria-label="Restart melody"><RotateCcw size={15}/></button>
        </div>
        <label className="flex items-center gap-2 text-[10px] text-[#969b91]"><Volume2 size={13}/><span>Tempo</span><input aria-label="Playback tempo" type="range" min="50" max="140" value={tempo} onChange={(event) => setTempo(Number(event.target.value))} className="w-20 accent-[#c8f169]"/></label>
      </div>
      {error && <p role="alert" className="mt-2 text-[10px] text-amber-300">{error}</p>}
      <p className="mt-2 text-[10px] text-[#777d70]">{finished ? "Nice work — play it again to practise." : playing ? (current && "rest" in current ? "Rest — wait for the next note." : "Follow the highlighted fret and listen to the rhythm.") : "No microphone or recording. Just listen and play along."}</p>
    </div>
  );
}
