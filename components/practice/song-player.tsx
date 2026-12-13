"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { fretNote } from "../../lib/music/notes";
import { playGuitarNote } from "../../lib/audio/guitar-synth";
import { SingleStringFretboard } from "../guitar/single-string-fretboard";
import rawSongConfig from "../../config/songs.json";

type SongNote = { fret: number; beats: number; lyricCue?: string } | { rest: true; beats: number };
type SongRow = { string: string; notes: SongNote[] };
type Song = {
  id: string; title: string; artist: string; category: string; difficulty: string;
  groupId: string; tempo: number; tuning: string; isActive: boolean;
  tags: string[]; description: string; playback: { sound: "acoustic" | "electric"; volume: number }; arrangement: { rows: SongRow[] };
};
const songConfig = rawSongConfig as { songs: Song[] };
type PlaybackStep = { string: string; fret: number; beats: number; lyricCue?: string; rowIndex: number; noteIndex: number } | { rest: true; beats: number };

const STRING_INDEX: Record<string, number> = { E: 0, A: 1, D: 2, G: 3, B: 4, e: 5 };

export function SongPlayer({ songId }: { songId: string }) {
  const song = songConfig.songs.find((item) => item.id === songId && item.isActive) as Song | undefined;
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<number | null>(null);
  const cursor = useRef(0);
  const cancelled = useRef(false);

  const steps = useMemo<PlaybackStep[]>(() => {
    if (!song) return [];
    return song.arrangement.rows.flatMap((row, rowIndex) =>
      row.notes.map((note, noteIndex): PlaybackStep =>
        "fret" in note
          ? { string: row.string, fret: note.fret, beats: note.beats, lyricCue: note.lyricCue, rowIndex, noteIndex }
          : { rest: true, beats: note.beats },
      ),
    );
  }, [song]);

  useEffect(() => {
    return () => {
      cancelled.current = true;
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  if (!song) {
    return (
      <div className="rounded-xl border border-white/[.07] bg-[#191b18] p-4 text-xs leading-5 text-[#b9a77d]">
        This song does not have an active arrangement yet. Add its notes to config/songs.json when ready.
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
      if (index >= steps.length) {
        setPlaying(false);
        setFinished(true);
        setActive(-1);
        return;
      }

      const step = steps[index];
      const durationMs = step.beats * 60000 / song.tempo;
      setActive(index);

      if (!("rest" in step)) {
        try {
          const stringIndex = STRING_INDEX[step.string];
          if (stringIndex === undefined) throw new Error("Unsupported guitar string");
          await playGuitarNote(
            fretNote(stringIndex, step.fret).midi,
            song.playback.sound,
            song.playback.volume,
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

  const currentStep = active >= 0 ? steps[active] : undefined;
  const currentNote = currentStep && !("rest" in currentStep)
    ? fretNote(STRING_INDEX[currentStep.string], currentStep.fret)
    : undefined;

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-white/[.08] bg-[#11130f]/90 p-3 sm:p-4">
      {song.id === "kal-ho-naa-ho" && (
        <div aria-live="polite" className="mb-4 rounded-xl border border-[#c8f169]/20 bg-[#c8f169]/[.07] px-4 py-3 text-center">
          <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#a7b987]">Sing along</p>
          <p className="mt-1 min-h-7 text-lg font-semibold text-[#f4f3ed]">{currentStep && !("rest" in currentStep) ? currentStep.lyricCue ?? "Listen to the melody" : "Press play to follow the words"}</p>
          {currentNote && currentStep && !("rest" in currentStep) && (
            <p className="mt-1 text-[10px] text-[#aeb3a5]">High e · Fret {currentStep.fret} · {currentNote.name}</p>
          )}
        </div>
      )}
      <div className="mb-3 flex items-center justify-between text-[10px] text-[#969b91]">
        <span>{song.category.replaceAll("-", " ")} · {song.difficulty}</span>
        <span>{song.tempo} BPM</span>
      </div>
      <div className="space-y-2" aria-label={`Song notes for ${song.title}`}>
        {song.arrangement.rows.map((row, rowIndex) => {
          const visibleNotes = row.notes
            .map((note, noteIndex) => ({ note, noteIndex }))
            .filter(
              (entry): entry is {
                note: Extract<SongNote, { fret: number }>;
                noteIndex: number;
              } => "fret" in entry.note,
            );
          const highlightedFrets = visibleNotes.map(({ note }) => note.fret);
          const activeNote = steps[active];
          const activeIndex = activeNote && !("rest" in activeNote) && activeNote.rowIndex === rowIndex
            ? visibleNotes.findIndex(({ noteIndex }) => noteIndex === activeNote.noteIndex)
            : -1;
          return (
            <SingleStringFretboard
              key={rowIndex}
              string={row.string}
              highlightedFrets={highlightedFrets}
              activeIndex={activeIndex}
            />
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-center gap-5">
        <button type="button" onClick={() => { stop(); setActive(-1); setFinished(false); start(0); }}
          aria-label="Restart song" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-[#aeb3a5] transition hover:bg-white/10">
          <RotateCcw size={17} />
        </button>
        <button type="button" onClick={() => (playing ? stop() : start(finished ? 0 : Math.max(0, active)))}
          aria-label={playing ? "Pause playback" : "Start playback"}
          className="grid h-12 w-12 place-items-center rounded-full bg-[#c8f169] text-[#15190e] shadow-[0_0_16px_rgba(200,241,105,.2)] transition hover:brightness-110">
          {playing ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}
        </button>
      </div>

      {error && <p role="alert" className="mt-3 text-center text-xs text-amber-300">{error}</p>}
      {finished && <p className="mt-3 text-center text-xs text-[#aeb3a5]">Song complete</p>}
    </section>
  );
}
