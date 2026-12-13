import { instrument, type SoundfontInstrument } from "soundfont-player";

export type GuitarTone = "acoustic" | "electric";

let audioContext: AudioContext | null = null;
const instruments = new Map<GuitarTone, Promise<SoundfontInstrument>>();

function getContext() {
  const AudioContextClass =
    window.AudioContext ||
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextClass) {
    throw new Error("Web Audio is not supported in this browser.");
  }

  audioContext ??= new AudioContextClass({ latencyHint: "interactive" });
  return audioContext;
}

function loadInstrument(context: AudioContext, tone: GuitarTone) {
  const cached = instruments.get(tone);
  if (cached) return cached;

  // Real sampled notes are fetched lazily from the FluidR3 GM soundfont.
  // The promise is cached so the samples are loaded only once per instrument.
  const name = tone === "acoustic" ? "acoustic_guitar_steel" : "electric_guitar_clean";
  const loading = instrument(context, name, {
    soundfont: "FluidR3_GM",
    format: "mp3",
    destination: context.destination,
    gain: 1,
  });
  instruments.set(tone, loading);
  loading.catch(() => instruments.delete(tone));
  return loading;
}

export async function playGuitarNote(
  midi: number,
  tone: GuitarTone,
  volume = 0.22,
  noteDurationSeconds?: number,
) {
  const context = getContext();

  // Resume synchronously from the Play tap to satisfy iOS Safari's audio policy.
  const resume = context.state === "running" ? Promise.resolve() : context.resume();
  const loading = loadInstrument(context, tone);
  await Promise.all([resume, loading]);

  if (context.state !== "running") {
    throw new Error("Audio is blocked. Allow sound for this site and tap again.");
  }

  const guitar = await loading;
  const duration = noteDurationSeconds ?? 1.1;
  guitar.play(midi, context.currentTime, {
    duration,
    gain: Math.max(0, Math.min(1, volume)),
  });
}
