"use client";

import { useMemo, useState } from "react";
import { AudioLines, CheckCircle2, ChevronRight, CircleHelp, Guitar, House, Library, Music2, Search, Sparkles, Trophy } from "lucide-react";
import { PracticePlayer } from "./practice/practice-player";
import { SongPlayer } from "./practice/song-player";
import groups from "../data/daily-practice.json";

type Tab = "Home" | "Practice" | "Songs" | "Progress";
type Song = (typeof groups)[number]["songs"][number] & { groupId: string; groupTitle: string };
const tabs: { id: Tab; icon: typeof House }[] = [
  { id: "Home", icon: House }, { id: "Practice", icon: Guitar },
  { id: "Songs", icon: Music2 }, { id: "Progress", icon: Trophy },
];

export function DailyPracticeApp() {
  const [tab, setTab] = useState<Tab>("Practice");
  const [groupId, setGroupId] = useState("single-string-basics");
  const [query, setQuery] = useState("");
  const songs = useMemo(() => groups.flatMap((group) => group.songs.map((song) => ({ ...song, groupId: group.id, groupTitle: group.title }))), []);
  const filteredSongs = songs.filter((song) => (song.title + song.artist + song.groupTitle).toLowerCase().includes(query.toLowerCase()));
  const selectedGroup = groups.find((group) => group.id === groupId) ?? groups[0];
  const selectGroup = (id: string) => { setGroupId(id); setTab("Practice"); };

  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-7 sm:pb-12 lg:px-10">
      <header className="sticky top-0 z-30 -mx-4 flex h-[68px] items-center justify-between border-b border-white/[0.08] bg-[#10110f]/95 px-4 backdrop-blur-xl sm:static sm:mx-0 sm:h-[76px] sm:bg-transparent sm:px-0">
        <button onClick={() => setTab("Home")} className="flex items-center gap-2.5" aria-label="PlayMySong home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#c8f169] text-[#15190e]"><Guitar size={20}/></span>
          <span className="text-[17px] font-bold tracking-tight">play<span className="text-[#c8f169]">my</span>song</span>
        </button>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {tabs.map(({ id, icon: Icon }) => <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm ${tab === id ? "bg-white/10 text-white" : "text-[#969b91] hover:text-white"}`}><Icon size={15}/>{id}</button>)}
        </nav>
        <div className="flex items-center gap-2"><button className="hidden rounded-full border border-white/10 p-2.5 text-[#a7ab9f] sm:inline-flex" aria-label="Help"><CircleHelp size={17}/></button><span className="flex items-center gap-2 rounded-full border border-white/10 py-1.5 pl-1.5 pr-3 text-sm"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#343c2b] text-xs font-bold text-[#c8f169]">R</span><span className="hidden sm:inline">My practice</span></span></div>
      </header>

      {tab === "Home" && <div className="space-y-7 py-7 sm:py-10">
        <section><p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-[#a7b987]"><Sparkles size={14}/> Your music journey starts here</p><h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">A little practice.<br/>A lot of <span className="text-[#c8f169]">music.</span></h1><p className="mt-3 max-w-lg text-sm leading-6 text-[#969b91]">Learn the melodies you love, one note at a time. Pick up your guitar and let’s play.</p></section>
        <section className="rounded-[26px] border border-[#c8f169]/20 bg-[#20271a] p-5 sm:p-7"><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#c8f169]"><AudioLines size={14}/> Your daily goal</p><h2 className="mt-3 text-2xl font-semibold">15 minutes of music.</h2><p className="mt-2 text-sm text-[#a6ad9a]">Start with one easy melody and build confidence every day.</p><button onClick={() => setTab("Practice")} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#c8f169] px-5 py-3 text-sm font-bold text-[#15190e]">Start daily practice <ChevronRight size={16}/></button></section>
        <section><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Your learning path</h2><button onClick={() => setTab("Practice")} className="text-sm text-[#c8f169]">View all</button></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{groups.slice(0,3).map((g) => <GroupCard key={g.id} group={g} onClick={() => selectGroup(g.id)}/>)}</div></section>
      </div>}

      {tab === "Practice" && <div className="space-y-7 py-7 sm:py-10">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#a7b987]"><Sparkles size={14}/> Beginner learning path</p><h1 className="text-3xl font-semibold sm:text-4xl">Daily guitar practice</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[#969b91]">Five simple stages. Start with one string, then work your way up to complete melodies.</p></div><span className="w-fit rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3 text-sm"><strong className="text-[#c8f169]">15 min</strong><span className="text-[#969b91]"> · daily goal</span></span></section>
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{groups.map((g) => <GroupCard key={g.id} group={g} selected={groupId === g.id} onClick={() => setGroupId(g.id)}/>)}</section>
        <section className="rounded-[26px] border border-white/10 bg-[#191b18] p-5 sm:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="text-xs font-semibold uppercase tracking-widest text-[#a7b987]">Selected group</p><h2 className="mt-1 text-xl font-semibold">{selectedGroup.title}</h2><p className="mt-1 text-sm text-[#969b91]">{selectedGroup.description}</p></div><span className="w-fit rounded-full bg-[#c8f169]/10 px-3 py-1.5 text-xs text-[#c8f169]">{selectedGroup.level} · {selectedGroup.strings}</span></div><div className="mt-5 grid gap-2 sm:grid-cols-2">{selectedGroup.songs.map((song) => <SongRow key={song.id} song={song} onClick={() => setTab("Songs")}/>)}</div></section>
        <section id="interactive-player" className="scroll-mt-24"><div className="mb-4"><h2 className="text-xl font-semibold">Interactive guitar practice</h2><p className="mt-1 text-sm text-[#969b91]">Hear each note, follow the fretboard and try playing it yourself.</p></div><PracticePlayer/></section>
      </div>}

      {tab === "Songs" && <div className="space-y-6 py-7 sm:py-10"><section><p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#a7b987]"><Library size={14}/> Song library</p><h1 className="text-3xl font-semibold sm:text-4xl">Find your next tune</h1><p className="mt-2 text-sm text-[#969b91]">Beginner-friendly Bollywood melodies and practice exercises.</p></section><label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3"><Search size={18} className="text-[#969b91]"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search songs or movies..." className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#73786e]"/></label><div className="grid gap-3 md:grid-cols-2">{filteredSongs.map((song) => <div key={song.id} className="rounded-2xl border border-white/10 bg-[#191b18] p-4"><SongRow song={song} onClick={() => selectGroup(song.groupId)}/><SongPlayer songId={song.id}/><p className="mt-3 text-xs text-[#858b7e]">Group: {song.groupTitle}</p></div>)}{filteredSongs.length === 0 && <p className="rounded-2xl border border-white/10 p-6 text-sm text-[#969b91]">No songs found. Try another title.</p>}</div><p className="rounded-2xl border border-amber-300/15 bg-amber-300/[.05] p-4 text-xs leading-5 text-[#c9b98f]">Bollywood fret-by-fret arrangements are being verified before they are marked ready. Unverified tabs are not presented as accurate.</p></div>}

      {tab === "Progress" && <div className="space-y-6 py-7 sm:py-10"><section><p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#a7b987]"><Trophy size={14}/> Your journey</p><h1 className="text-3xl font-semibold sm:text-4xl">Practice progress</h1><p className="mt-2 text-sm text-[#969b91]">Your practice summary will grow as you complete lessons.</p></section><div className="grid gap-3 sm:grid-cols-3"><Stat label="Lessons completed" value="0" icon={CheckCircle2}/><Stat label="Practice minutes" value="0" icon={AudioLines}/><Stat label="Current streak" value="0 days" icon={Trophy}/></div><section className="rounded-[26px] border border-white/10 bg-[#191b18] p-5 sm:p-6"><h2 className="font-semibold">Your learning path</h2><div className="mt-4 space-y-4">{groups.map((g) => <div key={g.id} className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[.06] text-xs font-bold text-[#c8f169]">{g.number}</span><div className="min-w-0 flex-1"><p className="text-sm font-medium">{g.title}</p><p className="mt-0.5 text-xs text-[#858b7e]">{g.songs.length} practice items</p></div><span className="text-xs text-[#858b7e]">Not started</span></div>)}</div></section></div>}

      <footer className="mt-8 hidden justify-between border-t border-white/[.08] pt-5 text-[11px] text-[#73796e] sm:flex"><span>© 2026 PlayMySong. Learn songs. Play your way.</span><span className="flex items-center gap-2"><Guitar size={13}/> Made for the love of playing.</span></footer>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#151713]/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-12px_35px_rgba(0,0,0,.3)] backdrop-blur-xl md:hidden" aria-label="Mobile navigation"><div className="mx-auto grid max-w-lg grid-cols-4">{tabs.map(({id,icon:Icon}) => <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined} className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium ${tab === id ? "text-[#c8f169]" : "text-[#858b7e]"}`}><Icon size={20}/><span>{id}</span>{tab === id && <span className="h-0.5 w-5 rounded-full bg-[#c8f169]"/>}</button>)}</div></nav>
    </main>
  );
}

function GroupCard({ group, selected = false, onClick }: { group: (typeof groups)[number]; selected?: boolean; onClick: () => void }) {
  return <button onClick={onClick} className={`rounded-[22px] border p-4 text-left transition sm:p-5 ${selected ? "border-[#c8f169]/45 bg-[#20271a]" : "border-white/10 bg-[#191b18] hover:border-white/20"}`}><div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c8f169]/10 text-sm font-bold text-[#c8f169]">{group.number}</span><ChevronRight size={17} className="text-[#858b7e]"/></div><h3 className="mt-4 font-semibold">{group.title}</h3><p className="mt-1 min-h-10 text-xs leading-5 text-[#969b91]">{group.description}</p><div className="mt-4 flex flex-wrap items-center gap-2 text-[10px]"><span className="rounded-full bg-white/[.06] px-2.5 py-1">{group.level}</span><span className="rounded-full bg-white/[.06] px-2.5 py-1">{group.strings}</span><span className="text-[#858b7e]">{group.songs.length} items</span></div></button>;
}

function SongRow({ song, onClick }: { song: Song | (typeof groups)[number]["songs"][number]; onClick: () => void }) {
  const ready = song.status === "Ready to practise";
  return <button onClick={onClick} className="flex w-full items-center gap-3 rounded-xl border border-white/[.07] bg-[#11130f]/60 p-3 text-left hover:border-white/20"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#c8f169]/10 text-[#c8f169]"><Music2 size={18}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{song.title}</span><span className="mt-1 block truncate text-[11px] text-[#858b7e]">{song.artist} · {song.strings}</span></span><span className={`max-w-[116px] text-right text-[10px] leading-4 ${ready ? "text-emerald-300" : "text-[#b9a77d]"}`}>{song.status}</span></button>;
}

function Stat({ label, value, icon: Icon }: { label: string; value: string; icon: typeof CheckCircle2 }) {
  return <div className="rounded-2xl border border-white/10 bg-[#191b18] p-4"><Icon size={18} className="text-[#c8f169]"/><p className="mt-4 text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-[#969b91]">{label}</p></div>;
}
