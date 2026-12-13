"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { fretNote } from "../../lib/music/notes";
import { playGuitarNote } from "../../lib/audio/guitar-synth";
import { SingleStringFretboard } from "../guitar/single-string-fretboard";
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
      {lyricWords.length > 0 && (
        <div aria-label={`${song.title} के बोल`} aria-live="polite" className="mb-4 rounded-xl border border-white/[.08] bg-white/[.035] px-4 py-4 text-center">
          <div className="space-y-1">
            {lyricLines.map((line) => (
              <div key={line} className="flex flex-wrap justify-center gap-x-2 gap-y-1">
                {lyricWords.map((word, index) => word.line === line ? (
                  <span key={`${word.line}-${word.start}`} className={`text-base font-semibold leading-8 transition-colors duration-150 ${index === activeLyricIndex ? "rounded-md bg-[#c8f169]/15 px-1 text-[#c8f169]" : "text-[#777d72]"}`}>
                    {word.text}
                  </span>
                ) : null)}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="mb-3 flex items-center justify-between text-[10px] text-[#969b91]">
        <span>{song.category.replaceAll("-", " ")} · {song.difficulty}</span>
        <span>{song.tempo} BPM</span>
      </div>
      <div className="space-y-3" aria-label={`Song notes for ${song.title}`}>
        {song.arrangement.rows.map((row, rowIndex) => {
          const visibleNotes = row.notes
            .map((note, noteIndex) => ({ note, noteIndex }))
            .filter(
              (entry): entry is {
                note: Extract<SongNote, { fret: number }>;
                noteIndex: number;
              } => "fret" in entry.note,
            );
          const activeNote = steps[active];
          const activeNoteIndex = activeNote && !("rest" in activeNote) && activeNote.rowIndex === rowIndex
            ? activeNote.noteIndex
            : -1;
          const lineGroups = [...new Set(visibleNotes.map(({ note }) => note.lyricLine ?? 0))]
            .map((line) => visibleNotes.filter(({ note }) => (note.lyricLine ?? 0) === line));

          return (
            <div key={rowIndex} className="space-y-3">
              {/* Mobile: break long melodies into short, readable five-note rows. */}
              <div className="space-y-2 md:hidden">
                {lineGroups.map((lineNotes, lineIndex) => (
                  <div key={lineIndex} className="space-y-1">
                    {lineGroups.length > 1 && (
                      <p className="pl-8 text-[9px] uppercase tracking-wider text-[#73796e]">Phrase {lineIndex + 1}</p>
                    )}
                    {Array.from({ length: Math.ceil(lineNotes.length / 5) }, (_, chunkIndex) => {
                      const chunk = lineNotes.slice(chunkIndex * 5, chunkIndex * 5 + 5);
                      const chunkActiveIndex = chunk.findIndex(({ noteIndex }) => noteIndex === activeNoteIndex);
                      return (
                        <SingleStringFretboard
                          key={`${lineIndex}-${chunkIndex}`}
                          string={row.string}
                          highlightedFrets={chunk.map(({ note }) => note.fret)}
                          activeIndex={chunkActiveIndex}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Desktop: retain the full phrase on one fretboard line. */}
              <div className="hidden md:block">
                <SingleStringFretboard
                  string={row.string}
                  highlightedFrets={visibleNotes.map(({ note }) => note.fret)}
                  activeIndex={visibleNotes.findIndex(({ noteIndex }) => noteIndex === activeNoteIndex)}
                />
              </div>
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
