import Link from "next/link";
import { ArrowUpRight, Guitar, Music2, Search } from "lucide-react";
import rawSongConfig from "../../config/songs.json";

const songs = rawSongConfig.songs.filter((song) => song.isActive);

export default function SongsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-12 pt-6 sm:px-7 sm:pt-10">
      <div className="mb-7 flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold tracking-tight">play<span className="text-[#c8f169]">my</span>song</Link>
        <Link href="/" className="inline-flex min-h-10 items-center rounded-full border border-white/10 px-4 text-xs text-[#b8bead]">Home</Link>
      </div>
      <header className="mb-7">
        <p className="text-[10px] uppercase tracking-[.2em] text-[#a7b987]">Your song library</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Pick a song. Play it your way.</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#969b91]">Choose a song to open its own lesson, explore the notes and play along on the fretboard.</p>
      </header>
      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="text-xs text-[#858b7e]">{songs.length} {songs.length === 1 ? "song" : "songs"} available</span>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-[10px] text-[#aeb3a5]"><Search size={13}/> Browse catalogue</span>
      </div>
      {songs.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {songs.map((song, index) => (
            <Link key={song.id} href={`/songs/${song.id}`} className="group relative flex min-h-[190px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#191b18] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#c8f169]/40 hover:bg-[#1d211a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8f169]">
              <div className="mb-5 flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-[#c8f169]/20 bg-[#c8f169]/10 text-[#c8f169]"><Music2 size={20}/></span>
                <span className="text-[10px] tabular-nums text-[#737a6c]">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="mt-auto">
                <h2 className="text-base font-semibold leading-snug">{song.title}</h2>
                <p className="mt-1 text-xs text-[#969b91]">{song.artist}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/[.06] px-2.5 py-1 text-[10px] capitalize text-[#b8bead]">{song.difficulty}</span>
                  <span className="rounded-full bg-white/[.06] px-2.5 py-1 text-[10px] text-[#b8bead]">{song.tempo} BPM</span>
                  <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-[#c8f169]">Open lesson <ArrowUpRight size={14}/></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/15 px-5 py-14 text-center">
          <Guitar size={28} className="mx-auto text-[#c8f169]"/>
          <h2 className="mt-4 text-base font-semibold">Your song library is waiting</h2>
          <p className="mt-2 text-sm text-[#969b91]">Add an active song to config/songs.json and it will appear here.</p>
        </div>
      )}
    </main>
  );
}
