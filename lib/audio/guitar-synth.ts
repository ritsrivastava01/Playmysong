import { Soundfont } from "smplr";

export type GuitarTone = "acoustic" | "electric";

let audioContext: AudioContext | null = null;
type GuitarInstrument = ReturnType<typeof Soundfont>;
const instruments = new Map<GuitarTone, GuitarInstrument>();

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

  // smplr uses General MIDI sampled instruments hosted separately from the npm package.
  const instrument = Soundfont(context, {
    instrument:
      tone === "acoustic"
        ? "acoustic guitar (steel)"
        : "electric guitar (clean)",
    volume: 127,
    velocity: 88,
  });

  instruments.set(tone, instrument);
  instrument.ready.catch(() => instruments.delete(tone));
  return instrument;
}

export async function playGuitarNote(
  midi: number,
  tone: GuitarTone,
  volume = 0.22,
  noteDurationSeconds?: number,
) {
  const context = getContext();

  // Resume from the user's Play tap before awaiting sample loading (iOS Safari policy).
  const resume =
    context.state === "running" ? Promise.resolve() : context.resume();
  const guitar = loadInstrument(context, tone);

  await Promise.all([resume, guitar.ready]);

  if (context.state !== "running") {
    throw new Error("Audio is blocked. Allow sound for this site and tap again.");
  }

  guitar.output.volume = Math.round(Math.max(0, Math.min(1, volume)) * 127);
  guitar.start({
    note: midi,
    velocity: 88,
    duration: noteDurationSeconds ?? 1.1,
  });
}
