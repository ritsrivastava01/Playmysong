"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { fretNote } from "../../lib/music/notes";
import { playGuitarNote } from "../../lib/audio/guitar-synth";
import rawSongConfig from "../../config/songs.json";

type SongNote = { fret: number; beats: number; lyricCue?: string; lyricLine?: number } | { rest: true; beats: number };
type SongRow = { string: string; notes: SongNote[] };
type Song = {
  id: string; title: string; artist: string; category: string; difficulty: string;
  groupId: string; tempo: number; tuning: string; isActive: boolean;
  tags: string[]; description: string; playback: { sound: "acoustic" | "electric"; volume: number }; arrangement: { rows: SongRow[] };
};
const songConfig = rawSongConfig as { songs: Song[] };
type PlaybackStep = { string: string; fret: number; beats: number; lyricCue?: string; lyricLine?: number; rowIndex: number; noteIndex: number } | { rest: true; beats: number };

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
          ? { string: row.string, fret: note.fret, beats: note.beats, lyricCue: note.lyricCue, lyricLine: note.lyricLine, rowIndex, noteIndex }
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

  const lyricWords = steps.reduce<{ text: string; line: number; start: number; end: number }[]>((words, step, index) => {
    if ("rest" in step || !step.lyricCue) return words;
    const line = step.lyricLine ?? 0;
    const previous = words[words.length - 1];
    if (previous && previous.text === step.lyricCue && previous.line === line) previous.end = index;
    else words.push({ text: step.lyricCue, line, start: index, end: index });
    return words;
  }, []);
  const activeLyricIndex = lyricWords.findIndex((word) => active >= word.start && active <= word.end);
  const lyricLines = [...new Set(lyricWords.map((word) => word.line))];

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-white/[.08] bg-[#11130f]/90 p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between text-[10px] text-[#969b91]">
        <span>{song.category.replaceAll("-", " ")} · {song.difficulty}</span>
        <span>{song.tempo} BPM</span>
      </div>
      <div className="space-y-4" aria-label={`Song notes for ${song.title}`}>
        {song.arrangement.rows.map((row, rowIndex) => {
          const visibleNotes = row.notes
            .map((note, noteIndex) => ({ note, noteIndex }))
            .filter((entry): entry is { note: Extract<SongNote, { fret: number }>; noteIndex: number } => "fret" in entry.note);
          const activeNote = steps[active];
          const activeNoteIndex = activeNote && !("rest" in activeNote) && activeNote.rowIndex === rowIndex
            ? activeNote.noteIndex
            : -1;
          const lineGroups = [...new Set(visibleNotes.map(({ note }) => note.lyricLine ?? 0))]
            .map((line) => visibleNotes.filter(({ note }) => (note.lyricLine ?? 0) === line));

          return (
            <div key={rowIndex} className="space-y-3">
              {lineGroups.map((lineNotes, lineIndex) => {
                const wordGroups = lineNotes.reduce<{ text: string; count: number; startNoteIndex: number; endNoteIndex: number }[]>((groups, entry) => {
                  const cue = entry.note.lyricCue;
                  if (!cue) return groups;
                  const previous = groups[groups.length - 1];
                  if (previous && previous.text === cue) {
                    previous.count += 1;
                    previous.endNoteIndex = entry.noteIndex;
                  } else {
                    groups.push({ text: cue, count: 1, startNoteIndex: entry.noteIndex, endNoteIndex: entry.noteIndex });
                  }
                  return groups;
                }, []);
                return (
                  <div key={lineIndex} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#c8f169] text-xs font-extrabold text-[#15190e]">{row.string}</span>
                      <div className="relative grid min-w-0 flex-1 items-center" style={{ gridTemplateColumns: `repeat(${lineNotes.length}, minmax(0, 1fr))` }}>
                        <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[#858b82]/70" />
                        {lineNotes.map(({ note, noteIndex }, index) => {
                          const isActive = noteIndex === activeNoteIndex;
                          return (
                            <span
                              key={noteIndex}
                              aria-label={`${row.string} string, fret ${note.fret}${isActive ? ", active note" : ""}`}
                              className={`relative z-10 mx-auto grid aspect-square w-full max-w-[27px] min-w-0 place-items-center rounded-full text-[11px] font-bold tabular-nums transition-colors duration-150 ${isActive
                                ? "bg-[#c8f169] text-[#15190e] shadow-[0_0_12px_rgba(200,241,105,.38)]"
                                : "bg-[#343a3d] text-[#f0f2ef]"}`}
                            >
                              {note.fret}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <div className="grid pl-9" style={{ gridTemplateColumns: `repeat(${lineNotes.length}, minmax(0, 1fr))` }} aria-label="Lyrics aligned with notes">
                      {wordGroups.map((word, wordIndex) => (
                        <span
                          key={`${word.startNoteIndex}-${wordIndex}`}
                          style={{ gridColumn: `span ${word.count} / span ${word.count}` }}
                          className={`min-w-0 text-center text-[11px] font-semibold leading-5 sm:text-sm ${active >= word.startNoteIndex && active <= word.endNoteIndex ? "text-[#c8f169]" : "text-[#d5d9ce]"}`}
                        >
                          {word.text}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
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
