"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { fretNote } from "../../lib/music/notes";
import { playGuitarNote } from "../../lib/audio/guitar-synth";
type Step={stringIndex:number;fret:number;beats:number}|{rest:true;beats:number};
const arrangements:Record<string,{tempo:number;steps:Step[]}>={
 "happy-birthday":{tempo:88,steps:[
 {stringIndex:2,fret:0,beats:.5},{stringIndex:2,fret:0,beats:.5},{stringIndex:2,fret:2,beats:1},{stringIndex:2,fret:0,beats:1},{stringIndex:2,fret:5,beats:1},{stringIndex:2,fret:4,beats:2},
 {stringIndex:2,fret:0,beats:.5},{stringIndex:2,fret:0,beats:.5},{stringIndex:2,fret:2,beats:1},{stringIndex:2,fret:0,beats:1},{stringIndex:2,fret:7,beats:1},{stringIndex:2,fret:5,beats:2},
 {stringIndex:2,fret:0,beats:.5},{stringIndex:2,fret:0,beats:.5},{stringIndex:2,fret:0,beats:1},{stringIndex:2,fret:9,beats:1},{stringIndex:2,fret:5,beats:1},{stringIndex:2,fret:4,beats:1},{stringIndex:2,fret:2,beats:2},
 {stringIndex:2,fret:10,beats:.5},{stringIndex:2,fret:10,beats:.5},{stringIndex:2,fret:9,beats:1},{stringIndex:2,fret:5,beats:1},{stringIndex:2,fret:7,beats:1},{stringIndex:2,fret:5,beats:2},{rest:true,beats:1}]},
 "open-string-warmup":{tempo:72,steps:[{stringIndex:3,fret:0,beats:1},{stringIndex:3,fret:2,beats:1},{stringIndex:3,fret:3,beats:1},{stringIndex:3,fret:5,beats:2},{rest:true,beats:1},{stringIndex:3,fret:5,beats:1},{stringIndex:3,fret:3,beats:1},{stringIndex:3,fret:2,beats:1},{stringIndex:3,fret:0,beats:2}]}
};
const names=["Low E","A","D","G","B","High e"];
const label=(n:number)=>n===.5?"½":String(n);
export function SongPlayer({songId}:{songId:string}){
 const arrangement=arrangements[songId];
 const [tempo,setTempo]=useState(arrangement?.tempo??88),[active,setActive]=useState(-1),[playing,setPlaying]=useState(false),[finished,setFinished]=useState(false),[error,setError]=useState("");
 const timer=useRef<number|null>(null),cursor=useRef(0),cancelled=useRef(false);
 useEffect(()=>()=>{cancelled.current=true;if(timer.current!==null)window.clearTimeout(timer.current);},[]);
 if(!arrangement)return <div className="rounded-xl border border-white/[.07] bg-[#191b18] p-4 text-xs leading-5 text-[#b9a77d]">This song's beginner fret arrangement is still being verified. It will appear here when ready.</div>;
 const stop=()=>{cancelled.current=true;if(timer.current!==null)window.clearTimeout(timer.current);timer.current=null;setPlaying(false);};
 const start=(from=0)=>{cancelled.current=false;setPlaying(true);setFinished(false);setError("");cursor.current=from;
  const next=async()=>{if(cancelled.current)return;const i=cursor.current;if(i>=arrangement.steps.length){setPlaying(false);setFinished(true);setActive(-1);return;}
   const step=arrangement.steps[i],ms=step.beats*60000/tempo;setActive(i);
   if(!("rest"in step)){try{await playGuitarNote(fretNote(step.stringIndex,step.fret).midi,"acoustic",.22,Math.max(.16,ms/1000*.9));}catch{setError("Sound could not start. Tap Play again.");setPlaying(false);return;}}
   if(cancelled.current)return;timer.current=window.setTimeout(()=>{cursor.current=i+1;void next();},ms);
  };void next();
 };
 const current=active>=0?arrangement.steps[active]:null;
 const note=current&&! ("rest"in current)?current:null;
 const stringIndex=note?.stringIndex??arrangement.steps.find(s=>!("rest"in s))!.stringIndex;
 const fret=note?.fret??null;
 const windowStart=fret===null?0:Math.max(0,Math.min(6,fret-3));
 const frets=Array.from({length:7},(_,i)=>windowStart+i);
 const upcoming=arrangement.steps.slice(Math.max(0,active),Math.max(0,active)+8);
 return <div className="rounded-2xl border border-white/[.08] bg-[#11130f]/90 p-3 sm:p-4">
  <div className="flex items-center justify-between gap-2"><div><p className="text-xs font-semibold text-[#e8ebdf]">Listen & play along</p><p className="mt-1 text-[10px] text-[#858b7e]">One string · {names[stringIndex]}</p></div><span className="rounded-full bg-[#c8f169]/10 px-2.5 py-1 text-[10px] font-semibold text-[#c8f169]">{tempo} BPM</span></div>
  <div className="mt-3 rounded-xl bg-[#1a1d17] p-3">
   <div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-semibold uppercase tracking-wider text-[#858b7e]">Beat guide</span><span className="text-[10px] text-[#c8f169]">{current&&!("rest"in current)?label(current.beats)+" beat":playing?"Rest":finished?"Done":"Ready"}</span></div>
   <div className="flex items-center gap-1.5">{upcoming.map((s,i)=><span key={Math.max(0,active)+i} className={`grid h-7 min-w-0 flex-1 place-items-center rounded-md text-[10px] font-bold ${i===0&&active>=0?"bg-[#c8f169] text-[#15190e]":"bg-white/[.07] text-[#aeb3a5]"}`}>{("rest"in s)?"—":label(s.beats)}</span>)}</div>
   <div className="mt-3 flex items-center justify-between text-[10px]"><span className="font-semibold text-[#c8f169]">{names[stringIndex]} string</span><span className="text-[#969b91]">{fret===null?(playing?"Rest":finished?"Completed":"Ready"):`Fret ${fret}`}</span></div>
   <div className="relative mt-3 flex items-center justify-between gap-1 px-0.5">
    <div className="absolute left-2 right-2 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#9a9d8f]/60"/>
    {frets.map(n=><div key={n} className="relative z-10 flex min-w-0 flex-1 flex-col items-center gap-1"><span className={`grid h-8 w-8 place-items-center rounded-full border text-[10px] font-bold ${fret===n?"border-[#c8f169] bg-[#c8f169] text-[#15190e] shadow-[0_0_14px_rgba(200,241,105,.35)]":"border-white/20 bg-[#252920] text-[#aeb3a5]"}`}>{n===0?"○":n}</span><span className="text-[9px] text-[#777d70]">{n}</span></div>)}
   </div>
   <p className="mt-2 text-center text-[9px] text-[#777d70]">Only the active string is shown · ○ = open string</p>
  </div>
  <div className="mt-3 flex items-center justify-between gap-2"><div className="flex items-center gap-2"><button onClick={()=>playing?stop():start(finished?0:Math.max(0,active))} className="inline-flex items-center gap-2 rounded-full bg-[#c8f169] px-4 py-2.5 text-xs font-bold text-[#15190e]">{playing?<Pause size={14}/>:<Play size={14} fill="currentColor"/>}{playing?"Pause":finished?"Play again":"Play"}</button><button onClick={()=>{stop();setActive(-1);setFinished(false);start(0);}} aria-label="Restart" className="rounded-full border border-white/10 p-2.5 text-[#aeb3a5]"><RotateCcw size={15}/></button></div><label className="flex items-center gap-1.5 text-[10px] text-[#969b91]"><Volume2 size={13}/>{tempo}<input aria-label="Playback tempo" type="range" min="50" max="140" value={tempo} onChange={e=>setTempo(Number(e.target.value))} className="w-16 accent-[#c8f169]"/></label></div>
  {error&&<p role="alert" className="mt-2 text-[10px] text-amber-300">{error}</p>}<p className="mt-2 text-[10px] text-[#777d70]">{finished?"Nice work — play it again.":playing?"Follow the highlighted fret and beat guide.":"No microphone or recording — listen and play along."}</p>
 </div>;
}
