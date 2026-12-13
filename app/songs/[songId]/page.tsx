import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock3, Guitar, Music2, Signal, SlidersHorizontal } from "lucide-react";
import rawSongConfig from "../../../config/songs.json";
import { SongPlayer } from "../../../components/practice/song-player";

const config = rawSongConfig as {
  songs: Array<{
    id: string; title: string; artist: string; category: string; difficulty: string;
    groupId: string; tempo: number; tuning: string; isActive: boolean;
    tags: string[]; description: string;
    arrangement: { rows: Array<{ string: string; notes: Array<{ fret: number; beats: number } | { rest: true; beats: number }> }> };
  }>;
};

type Props = { params: Promise<{ songId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { songId } = await params;
  const song = config.songs.find((item) => item.id === songId && item.isActive);
  if (!song) return { title: "Song not found | PlayMySong" };
  return {
    title: `${song.title} | PlayMySong`,
    description: `Learn to play ${song.title} on guitar with an interactive fretboard and guided playback.`,
  };
}

export function generateStaticParams() {
  return config.songs.filter((song) => song.isActive).map((song) => ({ songId: song.id }));
}

export default async function SongDetailPage({ params }: Props) {
  const { songId } = await params;
  const song = config.songs.find((item) => item.id === songId && item.isActive);
  if (!song) notFound();

  const noteCount = song.arrangement.rows.reduce((total, row) => total + row.notes.filter((note) => "fret" in note).length, 0);
  const strings = [...new Set(song.arrangement.rows.map((row) => row.string))].join(" · ");

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pt-7">
      <div className="mb-5 flex items-center justify-between">
        <Link href="/?tab=songs" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 px-4 text-sm text-[#d8dccf] transition hover:border-[#c8f169]/40 hover:text-[#c8f169]">
          <ArrowLeft size={16} /> <span>All songs</span>
        </Link>
        <Link href="/" className="text-sm font-semibold tracking-tight">play<span className="text-[#c8f169]">my</span>song</Link>
      </div>

      <section className="relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-[#191d16]">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_15%,rgba(200,241,105,.24),transparent_42%),linear-gradient(120deg,#20271b,#11130f_70%)]" />
        <div className="grid min-h-[270px] items-center gap-5 p-5 sm:min-h-[320px] sm:grid-cols-[1fr_260px] sm:p-8">
          <div className="order-2 sm:order-1">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#c8f169]/25 bg-[#c8f169]/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.18em] text-[#c8f169]">
              <Music2 size={12} /> Song lesson
            </p>
            <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{song.title}</h1>
            <p className="mt-2 text-sm text-[#b0b7a4] sm:text-base">{song.artist}</p>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[#a3a99a]">{song.description || "Learn this song one note at a time with the interactive PlayMySong fretboard."}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/[.07] px-3 py-1.5 text-xs capitalize text-[#e2e6d9]">{song.difficulty}</span>
              <span className="rounded-full bg-white/[.07] px-3 py-1.5 text-xs capitalize text-[#e2e6d9]">{song.category.replaceAll("-", " ")}</span>
            </div>
          </div>
          <div className="order-1 mx-auto grid aspect-square w-36 place-items-center rounded-[28px] border border-[#c8f169]/25 bg-[radial-gradient(circle_at_50%_35%,rgba(200,241,105,.28),rgba(200,241,105,.04)_65%)] shadow-[0_20px_70px_rgba(0,0,0,.25)] sm:order-2 sm:w-full">
            <div className="relative grid h-24 w-24 place-items-center rounded-full border border-[#c8f169]/30 bg-[#151a10]/80 text-[#c8f169] sm:h-36 sm:w-36">
              <Guitar size={58} strokeWidth={1.1} className="sm:hidden" />
              <Guitar size={88} strokeWidth={1.1} className="hidden sm:block" />
              <span className="absolute -right-2 -top-1 grid h-9 w-9 place-items-center rounded-full bg-[#c8f169] text-[#15190e]"><Music2 size={17}/></span>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Song information" className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Tempo", value: `${song.tempo} BPM`, icon: Clock3 },
          { label: "Tuning", value: song.tuning, icon: Guitar },
          { label: "Notes", value: String(noteCount), icon: Music2 },
          { label: "Strings", value: strings || "—", icon: SlidersHorizontal },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-[#191b18] p-3 sm:p-4">
            <Icon size={16} className="mb-3 text-[#c8f169]"/>
            <p className="text-[10px] uppercase tracking-wider text-[#858b7e]">{label}</p>
            <p className="mt-1 truncate text-sm font-semibold capitalize text-[#eef0e8]">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div><p className="text-[10px] uppercase tracking-[.18em] text-[#a7b987]">Play along</p><h2 className="mt-1 text-xl font-semibold sm:text-2xl">Your interactive lesson</h2></div>
          <span className="hidden items-center gap-1 text-[11px] text-[#858b7e] sm:inline-flex"><Signal size={13}/> Audio enabled</span>
        </div>
        <SongPlayer songId={song.id}/>
      </section>
      <p className="mt-6 text-center text-[11px] text-[#777d70]">New songs can be added in the song catalogue — their detail pages are generated automatically.</p>
    </main>
  );
}
