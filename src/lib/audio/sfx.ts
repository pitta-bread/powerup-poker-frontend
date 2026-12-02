export type SfxName = 'cardFlip' | 'chipClick' | 'powerUpChime' | 'winDing';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSfx(name: SfxName, volume: number, muted: boolean): void {
  if (muted || volume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const master = Math.min(1, Math.max(0, volume)) * 0.35;
  const now = ctx.currentTime;

  switch (name) {
    case 'cardFlip': {
      const duration = 0.045;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp((-i / sampleCount) * 6);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1800, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(master * 0.9, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(now);
      src.stop(now + duration);
      break;
    }

    case 'chipClick': {
      const freqs = [1800, 2900];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.85, now + 0.035);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(master * (idx === 0 ? 0.65 : 0.4), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      });
      break;
    }

    case 'powerUpChime': {
      const notes = [520, 780];
      notes.forEach((freq, i) => {
        const start = now + i * 0.055;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(master * 0.8, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.085);

        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.09);
      });
      break;
    }

    case 'winDing': {
      // C5 -> E5 -> G5
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const start = now + i * 0.075;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(master * 0.75, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.17);
      });
      break;
    }
  }
}
