// @module: signalloom.features.audio.synthSfx
// @purpose: Optional Web Audio synthesized tactile audio cues (muted by default, zero external assets).
// @depends-on: none
// @exports: TactileCueKind, playTactileTone

export type TactileCueKind = "rotate" | "locked" | "clash" | "solve";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || typeof window.AudioContext === "undefined") {
    return null;
  }
  if (!sharedCtx) {
    sharedCtx = new window.AudioContext();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playBeep(
  ctx: AudioContext,
  freq: number,
  delaySec: number,
  durSec: number,
  gainPeak: number
): void {
  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durSec + 0.01);
}

export function playTactileTone(kind: TactileCueKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (kind === "rotate") {
    playBeep(ctx, 440, 0, 0.04, 0.05);
  } else if (kind === "locked") {
    playBeep(ctx, 180, 0, 0.06, 0.05);
  } else if (kind === "clash") {
    playBeep(ctx, 150, 0, 0.09, 0.06);
  } else {
    playBeep(ctx, 523.25, 0, 0.1, 0.06);
    playBeep(ctx, 659.25, 0.07, 0.1, 0.06);
    playBeep(ctx, 783.99, 0.14, 0.16, 0.07);
  }
}
