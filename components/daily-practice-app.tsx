"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Guitar, House, Library, Music2, Search, Sparkles, Trophy } from "lucide-react";
import { PracticePlayer } from "./practice/practice-player";
import { SongPlayer } from "./practice/song-player";
import rawSongConfig from "../config/songs.json";

type Song = {
  id: string; title: string; artist: string; category: string; difficulty: string;
  groupId: string; tempo: number; tuning: string; isActive: boolean;
  tags: string[]; description: string; playback: { sound: string; volume: number }; arrangement: { rows: { string: string; notes: ({ fret: number; beats: number } | { rest: true; beats: number })[] }[] };
};
type LessonGroup = { id: string; number: string; title: string; level: string; strings: string; description: string; duration: string };
const config = rawSongConfig as { songs: Song[]; groups: LessonGroup[] };
type Tab = "Home" | "Practice" | "Songs" | "Progress";
const tabs: { id: Tab; icon: typeof House }[] = [
  { id: "Home", icon: House }, { id: "Songs", icon: Music2 },
  { id: "Practice", icon: Guitar }, { id: "Progress", icon: Trophy },
];

export function DailyPracticeApp() {
  const [tab, setTab] = useState<Tab>("Home");
  const [groupId, setGroupId] = useState("single-string-basics");
  const [selectedSongId, setSelectedSongId] = useState("happy-birthday");
  const [showFullPractice, setShowFullPractice] = useState(false);
  const [query, setQuery] = useState("");

  const songs = useMemo(() => config.songs.filter((song) => song.isActive), []);
  const groups = config.groups;
  const group = groups.find((item) => item.id === groupId) ?? groups[0];
  const groupSongs = songs.filter((song) => song.groupId === groupId);
  const song = groupSongs.find((item) => item.id === selectedSongId) ?? groupSongs[0];
  const filtered = songs.filter((item) => {
    const searchable = [item.title, item.artist, item.category, ...item.tags].join(" ").toLowerCase();
    return searchable.includes(query.toLowerCase());
  });

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-7 sm:pb-10">
      <header className="sticky top-0 z-30 -mx-3 flex h-[62px] items-center justify-between border-b border-white/[.08] bg-[#10110f]/95 px-3 backdrop-blur-xl sm:static sm:mx-0 sm:bg-transparent">
        <button onClick={() => setTab("Home")} className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#c8f169] text-[#15190e]"><Guitar size={20}/></span><b>play<span className="text-[#c8f169]">my</span>song</b></button>
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">{tabs.map(({id, icon: Icon}) => <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined} className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs transition ${tab === id ? "bg-white/10 text-[#c8f169]" : "text-[#969b91] hover:bg-white/5 hover:text-white"}`}><Icon size={15}/>{id}</button>)}</nav><span className="text-xs text-[#969b91] md:hidden">My practice</span>
      </header>

      {tab === "Home" && <div className="space-y-5 py-7"><p className="text-xs uppercase tracking-widest text-[#a7b987]"><Sparkles size={13} className="mr-2 inline"/>Your music journey</p><h1 className="text-3xl font-semibold">A little practice.<br/>A lot of <span className="text-[#c8f169]">music.</span></h1><p className="text-sm text-[#969b91]">Learn melodies one note at a time.</p><button onClick={() => setTab("Practice")} className="rounded-full bg-[#c8f169] px-5 py-3 text-sm font-bold text-[#15190e]">Start daily practice <ChevronRight size={15} className="inline"/></button></div>}

      {tab === "Practice" && <div className="mx-auto space-y-3 py-4">
        <section className="flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-widest text-[#a7b987]">Your practice room</p><h1 className="text-2xl font-semibold">Practice a song</h1><p className="mt-1 text-xs text-[#969b91]">Choose a lesson and follow one string at a time.</p></div><span className="rounded-lg border border-white/10 px-2.5 py-2 text-[10px] text-[#c8f169]">15 min goal</span></section>
        <section className="rounded-2xl border border-white/10 bg-[#191b18] p-3"><p className="mb-2 text-[11px] font-semibold text-[#aeb3a5]">Learning stage</p><div className="flex gap-2 overflow-x-auto pb-1">{groups.map((item) => <button key={item.id} onClick={() => {setGroupId(item.id);setSelectedSongId("");}} className={`shrink-0 rounded-full border px-3 py-2 text-[10px] ${groupId === item.id ? "border-[#c8f169]/50 bg-[#c8f169]/10 text-[#c8f169]" : "border-white/10 text-[#969b91]"}`}>{item.number} · {item.title}</button>)}</div><p className="mt-2 text-[10px] text-[#858b7e]">{group?.description}</p></section>
        <section className="rounded-2xl border border-white/10 bg-[#191b18] p-3"><div className="mb-2 flex justify-between"><p className="text-[11px] font-semibold text-[#aeb3a5]">Songs in this lesson</p><span className="text-[10px] text-[#858b7e]">{groupSongs.length} items</span></div>{groupSongs.length ? <div className="flex gap-2 overflow-x-auto pb-1">{groupSongs.map((item) => <button key={item.id} onClick={() => setSelectedSongId(item.id)} className={`min-w-[150px] rounded-xl border p-3 text-left ${selectedSongId === item.id ? "border-[#c8f169]/50 bg-[#c8f169]/10" : "border-white/[.08] bg-[#11130f]/60"}`}><span className="flex items-center gap-2"><Music2 size={14} className="text-[#c8f169]"/><b className="truncate text-xs">{item.title}</b></span><span className="mt-1 block truncate text-[10px] text-[#858b7e]">{item.artist}</span></button>)}</div> : <p className="py-3 text-xs text-[#858b7e]">No songs in this lesson yet. Add one to config/songs.json.</p>}</section>
        {song && <section><div className="mb-2 flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-widest text-[#a7b987]">Now practising</p><h2 className="text-lg font-semibold">{song.title}</h2><p className="mt-1 text-[10px] text-[#858b7e]">{song.tags.join(" · ")}</p></div><span className="rounded-full bg-[#c8f169]/10 px-2.5 py-1 text-[10px] text-[#c8f169]">{song.difficulty}</span></div><SongPlayer key={song.id} songId={song.id}/></section>}
        <button onClick={() => setShowFullPractice((value) => !value)} className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#191b18] px-4 py-3 text-left text-xs text-[#aeb3a5]"><span><Guitar size={15} className="mr-2 inline text-[#c8f169]"/>Full fretboard & microphone practice</span><ChevronRight size={15} className={showFullPractice ? "rotate-90" : ""}/></button>{showFullPractice && <PracticePlayer/>}
      </div>}

      {tab === "Songs" && <div className="space-y-4 py-7"><section><p className="text-xs uppercase tracking-widest text-[#a7b987]"><Library size={14} className="mr-2 inline"/>Song library</p><h1 className="text-3xl font-semibold">Find your next tune</h1><p className="mt-2 text-sm text-[#969b91]">Choose a song to open its own lesson and fretboard.</p></section>
        <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.035] px-4 py-3"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search songs, tags or movies..." className="min-w-0 flex-1 bg-transparent text-sm outline-none"/></label>
        <div className="space-y-2">{filtered.map((item) => <Link key={item.id} href={`/songs/${item.id}`} className="flex min-h-[76px] w-full items-center gap-3 rounded-xl border border-white/10 bg-[#191b18] p-3 text-left transition hover:border-[#c8f169]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8f169]"><Music2 size={18} className="text-[#c8f169]"/><span className="min-w-0 flex-1"><b className="block truncate text-sm">{item.title}</b><small className="block text-[#858b7e]">{item.artist} · {item.tags.join(", ")}</small></span><ChevronRight size={15}/></Link>)}</div>
      </div>}

      {tab === "Progress" && <div className="space-y-5 py-7"><p className="text-xs uppercase tracking-widest text-[#a7b987]"><Trophy size={14} className="mr-2 inline"/>Your journey</p><h1 className="text-3xl font-semibold">Practice progress</h1><div className="grid grid-cols-3 gap-2">{[["Lessons","0"],["Minutes","0"],["Streak","0 days"]].map(([label, value]) => <div key={label} className="rounded-xl border border-white/10 bg-[#191b18] p-3"><b className="block text-xl">{value}</b><small className="text-[#969b91]">{label}</small></div>)}</div><div className="space-y-3 rounded-xl border border-white/10 bg-[#191b18] p-4">{groups.map((item) => <div key={item.id} className="flex justify-between text-sm"><span>{item.number} · {item.title}</span><span className="text-xs text-[#858b7e]">Not started</span></div>)}</div></div>}

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#151713]/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-12px_35px_rgba(0,0,0,.3)] backdrop-blur-xl md:hidden"><div className="mx-auto grid max-w-lg grid-cols-4">{tabs.map(({id, icon: Icon}) => <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined} className={`flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] ${tab === id ? "text-[#c8f169]" : "text-[#858b7e]"}`}><Icon size={19}/><span>{id}</span></button>)}</div></nav>
    </main>
  );
}
