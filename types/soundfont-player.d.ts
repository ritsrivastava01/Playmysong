declare module "soundfont-player" {
  export interface SoundfontInstrument {
    play(
      note: number,
      when?: number,
      options?: { duration?: number; gain?: number },
    ): AudioNode;
  }

  export function instrument(
    context: AudioContext,
    name: string,
    options?: {
      soundfont?: string;
      format?: "mp3" | "ogg";
      destination?: AudioNode;
      gain?: number;
    },
  ): Promise<SoundfontInstrument>;
}
