export interface AudioConfig {
  volume: number;
  muted: boolean;
  switchType: 'cherry-blue' | 'cherry-brown' | 'cherry-red';
  windowSounds: boolean;
  bootSound: boolean;
}

let activeAudioConfig: AudioConfig = {
  volume: 0.8,
  muted: false,
  switchType: 'cherry-blue',
  windowSounds: true,
  bootSound: true,
};

// Initialize config from localStorage if available
if (typeof window !== 'undefined') {
  try {
    const saved = localStorage.getItem('nbonline_audio_config');
    if (saved) {
      activeAudioConfig = { ...activeAudioConfig, ...JSON.parse(saved) };
    }
  } catch {}
}

export function getAudioConfig(): AudioConfig {
  return { ...activeAudioConfig };
}

type AudioConfigListener = (config: AudioConfig) => void;
const audioListeners = new Set<AudioConfigListener>();

export function subscribeAudioConfig(listener: AudioConfigListener): () => void {
  audioListeners.add(listener);
  return () => {
    audioListeners.delete(listener);
  };
}

export function setAudioConfig(partial: Partial<AudioConfig>): AudioConfig {
  activeAudioConfig = { ...activeAudioConfig, ...partial };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('nbonline_audio_config', JSON.stringify(activeAudioConfig));
    } catch {}
  }
  const snapshot = { ...activeAudioConfig };
  audioListeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {}
  });
  return snapshot;
}

let audioCtx: AudioContext | null = null;

function getEffectiveVolume(baseGain: number): number {
  const vol = Math.max(0, Math.min(1, activeAudioConfig.volume));
  return Math.max(0.0001, baseGain * vol);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (activeAudioConfig.muted || activeAudioConfig.volume <= 0) return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeyClick(type: 'cherry-blue' | 'cherry-brown' | 'cherry-red' = activeAudioConfig.switchType) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    if (type === 'cherry-blue') {
      // High-pitched click + tactile bottom out
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1800 + Math.random() * 400, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.035);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.Q.setValueAtTime(4, now);

      gain.gain.setValueAtTime(getEffectiveVolume(0.08), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    } else if (type === 'cherry-brown') {
      // Tactile bump with medium thud
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600 + Math.random() * 150, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.05);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1500, now);

      gain.gain.setValueAtTime(getEffectiveVolume(0.07), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    } else {
      // Cherry Red: Smooth linear thud
      osc.type = 'sine';
      osc.frequency.setValueAtTime(350 + Math.random() * 80, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.06);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);

      gain.gain.setValueAtTime(getEffectiveVolume(0.06), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    }

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // ignore audio context failures
  }
}

export function playWindowOpen() {
  if (!activeAudioConfig.windowSounds) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    gain.gain.setValueAtTime(getEffectiveVolume(0.04), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } catch {}
}

export function playWindowClose() {
  if (!activeAudioConfig.windowSounds) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.1);
    gain.gain.setValueAtTime(getEffectiveVolume(0.04), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  } catch {}
}

export function playWindowSnap() {
  if (!activeAudioConfig.windowSounds) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.setValueAtTime(780, now + 0.04);
    gain.gain.setValueAtTime(getEffectiveVolume(0.03), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  } catch {}
}

export function playKernelBootSound(force: boolean = false) {
  if (!force && !activeAudioConfig.bootSound) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    // Retro BIOS beep + chord
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'square';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(880, now);
    osc1.frequency.setValueAtTime(1320, now + 0.08);
    osc2.frequency.setValueAtTime(440, now);
    osc2.frequency.setValueAtTime(660, now + 0.08);
    gain.gain.setValueAtTime(getEffectiveVolume(0.05), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.3);
    osc2.stop(now + 0.3);
  } catch {}
}

