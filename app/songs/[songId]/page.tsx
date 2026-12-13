import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft, ArrowRight, Clock3, Guitar, Headphones,
  Music2, Sparkles, SlidersHorizontal, Waves,
} from "lucide-react";
import rawSongConfig from "../../../config/songs.json";
import { SongPlayer } from "../../../components/practice/song-player";

const config = rawSongConfig as {
  songs: Array<{
    id: string;
    title: string;
    artist: string;
    category: string;
    difficulty: string;
    groupId: string;
    tempo: number;
    tuning: string;
    isActive: boolean;
    tags: string[];
    description: string;
    coverImage?: string;
    arrangement: {
      rows: Array<{
        string: string;
        notes: Array<{ fret: number; beats: number } | { rest: true; beats: number }>;
      }>;
    };
  }>;
};

type Props = { params: Promise<{ songId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { songId } = await params;
  const song = config.songs.find((item) => item.id === songId && item.isActive);
  if (!song) return { title: "Song not found | PlayMySong" };
  return {
    title: `${song.title} | PlayMySong`,
    description: `Learn ${song.title} on guitar with a guided lesson and interactive fretboard.`,
  };
}

export function generateStaticParams() {
  return config.songs.filter((song) => song.isActive).map((song) => ({ songId: song.id }));
}

export default async function SongDetailPage({ params }: Props) {
  const { songId } = await params;
  const song = config.songs.find((item) => item.id === songId && item.isActive);
  if (!song) notFound();

  const noteCount = song.arrangement.rows.reduce(
    (total, row) => total + row.notes.filter((note) => "fret" in note).length,
    0,
  );
  const strings = [...new Set(song.arrangement.rows.map((row) => row.string))];
  const previewNotes = song.arrangement.rows.flatMap((row) =>
    row.notes.filter((note): note is { fret: number; beats: number } => "fret" in note)
      .map((note) => ({ string: row.string, fret: note.fret })),
  ).slice(0, 18);

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 pb-12 pt-4 sm:px-7 sm:pt-7">
      <div className="mb-5 flex items-center justify-between">
        <Link href="/songs" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 px-4 text-sm text-[#d8dccf] transition hover:border-[#c8f169]/40 hover:text-[#c8f169]">
          <ArrowLeft size={16}/> All songs
        </Link>
        <Link href="/" className="text-sm font-bold tracking-tight">play<span className="text-[#c8f169]">my</span>song</Link>
      </div>

      <section className="relative isolate overflow-hidden rounded-[30px] border border-white/10 bg-[#171b13]">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_38%,rgba(200,241,105,.22),transparent_38%),radial-gradient(ellipse_at_12%_100%,rgba(94,117,57,.20),transparent_45%),linear-gradient(115deg,#222a1b_0%,#171b13_58%,#10120e_100%)]"/>
        <div className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full border border-white/[.06] sm:h-[440px] sm:w-[440px]"/>
        <div className="grid items-center gap-7 p-5 sm:grid-cols-[minmax(0,1fr)_300px] sm:gap-10 sm:p-9 lg:p-12">
          <div className="order-2 sm:order-1">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#c8f169]/25 bg-[#c8f169]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-[#c8f169]">
              <Sparkles size={12}/> Your next guitar lesson
            </div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[.16em] text-[#aab39a]">{song.artist}</p>
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.02] tracking-[-.045em] text-[#f4f3ed] sm:text-5xl lg:text-6xl">{song.title}</h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[#b0b7a4] sm:text-base">
              {song.description || "Learn this melody one note at a time. Listen, follow the fretboard, and play along at your own pace."}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs capitalize text-[#e6eadf]">{song.difficulty}</span>
              <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs capitalize text-[#e6eadf]">{song.category.replaceAll("-", " ")}</span>
              {song.tags.slice(0, 2).map((tag) => <span key={tag} className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-[#b8bead]">{tag}</span>)}
            </div>
            <a href="#lesson" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#c8f169] px-5 text-sm font-bold text-[#15190e] shadow-[0_8px_28px_rgba(200,241,105,.18)] transition hover:brightness-110">
              Start learning <ArrowRight size={16}/>
            </a>
          </div>
          <div className="order-1 mx-auto w-full max-w-[210px] sm:order-2 sm:max-w-none">
            <div className="relative aspect-square overflow-hidden rounded-[30px] border border-[#c8f169]/25 bg-[#11150d]/80 p-2 shadow-[0_24px_80px_rgba(0,0,0,.4)] sm:rotate-2">
              <div className="absolute inset-0 rounded-[26px] bg-[radial-gradient(circle_at_50%_45%,rgba(200,241,105,.16),transparent_65%)]"/>
              <Image
                src={song.coverImage || "/images/songs/default-song-cover.svg"}
                alt={`${song.title} song artwork`}
                width={420}
                height={420}
                priority
                className="relative h-full w-full rounded-[22px] object-contain p-2"
              />
            </div>
            <p className="mt-4 text-center text-[10px] font-semibold uppercase tracking-[.2em] text-[#879078]">Play it. Feel it. Learn it.</p>
          </div>
        </div>
      </section>

      <section aria-label="Song details" className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Tempo", value: `${song.tempo} BPM`, icon: Waves },
          { label: "Tuning", value: song.tuning, icon: Guitar },
          { label: "Notes", value: String(noteCount), icon: Music2 },
          { label: "Strings", value: strings.join(" · ") || "—", icon: SlidersHorizontal },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-[#191b18] p-3.5 sm:p-4">
            <Icon size={17} className="mb-3 text-[#c8f169]"/>
            <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#858b7e]">{label}</p>
            <p className="mt-1 truncate text-sm font-semibold capitalize text-[#eef0e8]">{value}</p>
          </div>
        ))}
      </section>

      <section className="my-8">
        <div className="mb-4">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#a7b987]">A simple learning path</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#f4f3ed]">Learn it in 3 steps</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { number: "01", title: "Listen & follow", detail: "Start the lesson and hear each note as the fretboard guides you.", icon: Headphones },
            { number: "02", title: "Watch the frets", detail: "Follow the highlighted position and notice which string is being played.", icon: Guitar },
            { number: "03", title: "Play along", detail: "Pick up your guitar and repeat the melody at a comfortable pace.", icon: Music2 },
          ].map(({ number, title, detail, icon: Icon }) => (
            <div key={number} className="rounded-2xl border border-white/10 bg-[#191b18] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-bold tracking-[.18em] text-[#c8f169]">{number}</span>
                <Icon size={18} className="text-[#a7b987]"/>
              </div>
              <h3 className="text-sm font-semibold text-[#eef0e8]">{title}</h3>
              <p className="mt-2 text-xs leading-5 text-[#969b91]">{detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="lesson" className="scroll-mt-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#a7b987]">Your interactive lesson</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#f4f3ed]">Follow the melody</h2>
            <p className="mt-1 text-xs text-[#969b91]">The active note lights up as the reference melody plays.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-[10px] text-[#aeb3a5]"><Headphones size={13} className="text-[#c8f169]"/> Audio lesson</span>
        </div>
        <SongPlayer songId={song.id}/>
      </section>

      <section className="mt-6 rounded-2xl border border-[#c8f169]/15 bg-[#20271a]/70 p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Music2 size={16} className="text-[#c8f169}"/>
          <h2 className="text-sm font-semibold">Melody at a glance</h2>
          <span className="ml-auto text-[10px] text-[#969b91]">{previewNotes.length}{noteCount > previewNotes.length ? "+" : ""} notes preview</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {previewNotes.map((note, index) => (
            <span key={index} className="inline-flex min-w-12 flex-col items-center rounded-xl border border-white/10 bg-[#11130f]/70 px-2.5 py-2">
              <span className="text-sm font-bold text-[#c8f169]">{note.fret}</span>
              <span className="mt-0.5 text-[9px] text-[#858b7e]">{note.string} string</span>
            </span>
          ))}
        </div>
        <p className="mt-3 text-[10px] leading-5 text-[#858b7e]">These are the frets used in this arrangement. Use the player above to hear them in sequence.</p>
      </section>

      <div className="mt-8 flex justify-center">
        <Link href="/songs" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 px-4 text-xs text-[#b8bead] transition hover:border-[#c8f169]/40 hover:text-[#c8f169]">
          <ArrowLeft size={14}/> Back to all songs
        </Link>
      </div>
    </main>
  );
}
