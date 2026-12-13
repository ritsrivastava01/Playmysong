export type GuitarTone = "acoustic" | "electric";

let context: AudioContext | null = null;
let guitar: AudioWorkletNode | null = null;
let output: GainNode | null = null;
let loading: Promise<void> | null = null;
let activeTone: GuitarTone | null = null;

const OPEN_STRINGS = [82.407, 110, 146.832, 195.998, 246.942, 329.628];

const INSTRUMENTS = {
  acoustic: {
    brightness: 0.55,
    decaySeconds: 4.5,
    combDepth: 0.22,
    combFrac: 0.11,
    fretNoise: 0.5,
    modes: [
      { name: "air", freqHz: 100, q: 20, gainDb: 6 },
      { name: "top", freqHz: 200, q: 25, gainDb: 8 },
      { name: "back", freqHz: 220, q: 22, gainDb: 4.5 },
      { name: "cross-dipole", freqHz: 400, q: 15, gainDb: 3.5 },
      { name: "upper-top", freqHz: 550, q: 12, gainDb: 2.5 },
    ],
  },
  electric: {
    brightness: 0.6,
    decaySeconds: 6,
    combDepth: 0.92,
    combFrac: 0.152,
    fretNoise: 0.35,
    modes: [
      { name: "body-flex", freqHz: 420, q: 8, gainDb: 0.8 },
      { name: "upper-flex", freqHz: 950, q: 8, gainDb: 0.4 },
    ],
  },
} as const;

function getAudioContext() {
  const AudioContextClass =
    window.AudioContext ||
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextClass) throw new Error("Web Audio is not supported in this browser.");
  context ??= new AudioContextClass({ latencyHint: "interactive" });
  return context;
}

async function ensureGuitar(tone: GuitarTone, volume: number) {
  const ctx = getAudioContext();

  // Resume synchronously from the user's tap before awaiting AudioWorklet loading.
  const resume = ctx.state === "suspended" ? ctx.resume() : Promise.resolve();

  if (!guitar) {
    loading ??= (async () => {
      await ctx.audioWorklet.addModule("/audio/fretwork-worklet.js");
      const node = new AudioWorkletNode(ctx, "fretwork-string", {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
      });
      const master = ctx.createGain();
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 6;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.15;
      master.gain.value = Math.max(0, Math.min(1, volume * 3.5));
      node.connect(master);
      master.connect(limiter);
      limiter.connect(ctx.destination);
      guitar = node;
      output = master;
      node.port.postMessage({ t: "tuning", f: OPEN_STRINGS });
    })().catch((error) => {
      loading = null;
      throw error;
    });
  }

  await Promise.all([resume, loading ?? Promise.resolve()]);
  if (ctx.state !== "running") throw new Error("Audio is blocked. Tap Play again to enable sound.");

  if (activeTone !== tone && guitar) {
    const instrument = INSTRUMENTS[tone];
    guitar.port.postMessage({ t: "inst", inst: instrument });
    guitar.port.postMessage({ t: "body", v: tone === "acoustic" ? 1.35 : 0.5 });
    guitar.port.postMessage({ t: "couple", v: tone === "acoustic" ? 0.54 : 0.38 });
    activeTone = tone;
  }
  if (output) output.gain.setTargetAtTime(Math.max(0, Math.min(1, volume * 3.5)), ctx.currentTime, 0.015);
  return { ctx, node: guitar! };
}

function resolveString(midi: number, preferred?: number) {
  if (preferred !== undefined && preferred >= 0 && preferred < 6) return preferred;
  let best = 0;
  let lowestFret = Infinity;
  for (let stringIndex = 0; stringIndex < OPEN_STRINGS.length; stringIndex++) {
    const fret = midi - Math.round(69 + 12 * Math.log2(OPEN_STRINGS[stringIndex] / 440));
    if (fret >= 0 && fret <= 24 && fret < lowestFret) {
      best = stringIndex;
      lowestFret = fret;
    }
  }
  return best;
}

function postPluck(
  node: AudioWorkletNode,
  ctx: AudioContext,
  stringIndex: number,
  midi: number,
  velocity: number,
  at: number,
  duration: number,
) {
  const frequency = 440 * Math.pow(2, (midi - 69) / 12);
  node.port.postMessage({
    t: "pluck",
    s: stringIndex,
    freq: frequency,
    vel: Math.max(0.04, Math.min(1, velocity)),
    pos: 0.18,
    hard: 0.32,
    noise: 0.08,
    at,
  });
  node.port.postMessage({ t: "mute", s: stringIndex, a: 0, at: at + Math.max(0.12, duration) });
}

export async function playGuitarNote(
  midi: number,
  tone: GuitarTone,
  volume = 0.82,
  noteDurationSeconds = 0.72,
  stringIndex?: number,
) {
  const { ctx, node } = await ensureGuitar(tone, volume);
  const at = ctx.currentTime + 0.012;
  postPluck(node, ctx, resolveString(midi, stringIndex), midi, 0.82, at, noteDurationSeconds);
}

export async function strumGuitarChord(
  frets: Array<number | null>,
  tone: GuitarTone,
  direction: "down" | "up" = "down",
  volume = 0.82,
  spreadSeconds = 0.018,
) {
  const { ctx, node } = await ensureGuitar(tone, volume);
  const indices = Array.from({ length: 6 }, (_, index) => index)
    .filter((index) => frets[index] !== null && frets[index] !== undefined);
  const ordered = direction === "down" ? indices : indices.reverse().slice(0, Math.max(1, indices.length - 1));
  const start = ctx.currentTime + 0.012;
  ordered.forEach((stringIndex, order) => {
    const fret = frets[stringIndex] ?? 0;
    const openMidi = Math.round(69 + 12 * Math.log2(OPEN_STRINGS[stringIndex] / 440));
    postPluck(node, ctx, stringIndex, openMidi + fret, direction === "down" ? 0.78 : 0.66,
      start + order * spreadSeconds, 0.9);
  });
}

export function stopGuitar() {
  if (!context || !guitar) return;
  guitar.port.postMessage({ t: "silence" });
}
