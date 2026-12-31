// Pure Web Audio API gentle ambient melody engine + optional custom MP3 support

const MELODIES = {
  romantic: {
    label: 'Piano Romantis (Lembut)',
    tempo: 680,
    wave: 'sine',
    volume: 0.05,
    notes: [
      261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 329.63, 392.0,
      293.66, 349.23, 440.0, 523.25, 493.88, 440.0, 392.0, 329.63,
    ],
  },
  festive: {
    label: 'Lonceng Perayaan (Ceria)',
    tempo: 520,
    wave: 'triangle',
    volume: 0.04,
    notes: [
      392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 587.33,
      440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88,
    ],
  },
  serene: {
    label: 'Harmoni Damai (Khidmat)',
    tempo: 900,
    wave: 'sine',
    volume: 0.042,
    notes: [
      220.0, 261.63, 329.63, 392.0, 329.63, 293.66, 261.63, 246.94,
      196.0, 246.94, 293.66, 329.63, 293.66, 261.63, 246.94, 220.0,
    ],
  },
  celebration: {
    label: 'Musik Hangat (Ulang Tahun)',
    tempo: 480,
    wave: 'triangle',
    volume: 0.04,
    notes: [
      261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
      261.63, 261.63, 293.66, 261.63, 392.0, 349.23,
      261.63, 261.63, 523.25, 440.0, 349.23, 329.63, 293.66,
    ],
  },
};

export const MUSIC_PRESETS = [
  { id: 'romantic', label: 'Piano Romantis (Lembut)' },
  { id: 'festive', label: 'Lonceng Perayaan (Ceria)' },
  { id: 'celebration', label: 'Musik Hangat (Ulang Tahun)' },
  { id: 'serene', label: 'Harmoni Damai (Khidmat)' },
  { id: 'none', label: 'Tanpa Musik' },
];

class AmbientAudioPlayer {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.noteIdx = 0;
    this.playing = false;
    this.audioEl = null;
    this.currentPreset = 'romantic';
  }

  stop() {
    this.playing = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
      } catch {
        // ignore
      }
      this.audioEl = null;
    }
  }

  playTone(freq, wave, volume, durationSec) {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
    } catch {
      // ignore audio context errors
    }
  }

  play({ preset = 'romantic', customAudioUrl = null } = {}) {
    this.stop();
    if (preset === 'none' && !customAudioUrl) return false;

    if (customAudioUrl) {
      try {
        const el = new Audio(customAudioUrl);
        el.loop = true;
        el.volume = 0.55;
        el.play().catch(() => {});
        this.audioEl = el;
        this.playing = true;
        return true;
      } catch {
        return false;
      }
    }

    const config = MELODIES[preset] || MELODIES.romantic;
    this.currentPreset = preset;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      return false;
    }

    this.playing = true;
    this.noteIdx = 0;

    const trigger = () => {
      if (!this.playing) return;
      const freq = config.notes[this.noteIdx % config.notes.length];
      this.playTone(freq, config.wave, config.volume, (config.tempo / 1000) * 1.9);
      // Soft fifth harmony every 4th note
      if (this.noteIdx % 4 === 0) {
        this.playTone(freq * 0.5, 'sine', config.volume * 0.55, (config.tempo / 1000) * 3.4);
      }
      this.noteIdx += 1;
    };

    trigger();
    this.timer = setInterval(trigger, config.tempo);
    return true;
  }
}

export const ambientAudio = new AmbientAudioPlayer();
