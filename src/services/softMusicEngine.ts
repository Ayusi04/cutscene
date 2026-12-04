import { SoftMusicComposition } from '../data/softMusicCatalog';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Generates a warm, studio-like stereo reverb impulse response
 * so soft notes bloom gently without harshness or ringing.
 */
function createWarmReverbImpulse(
  ctx: AudioContext,
  durationSec = 2.9,
  decay = 2.6
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    let lastSample = 0;
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      // Smooth initial pre-delay fade-in to avoid metallic slap
      const preFade = Math.min(1, i / (sampleRate * 0.025));
      const envelope = Math.pow(1 - progress, decay) * preFade;
      const white = Math.random() * 2 - 1;
      // One-pole lowpass smoothing inside the impulse for warm air
      lastSample = lastSample * 0.62 + white * 0.38;
      data[i] = lastSample * envelope;
    }
  }
  return impulse;
}

/**
 * Generates a soft filtered brown-noise buffer for subtle rain or vinyl room warmth.
 */
function createSoftAmbienceBuffer(
  ctx: AudioContext,
  mode: 'soft-rain' | 'vinyl-warmth'
): AudioBuffer {
  const durationSec = 6;
  const length = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let brown = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      brown = (brown + 0.02 * white) / 1.02;
      // Smooth seam at loop edges
      const fadeSamples = Math.floor(ctx.sampleRate * 0.12);
      let edgeGain = 1;
      if (i < fadeSamples) edgeGain = i / fadeSamples;
      else if (i > length - fadeSamples) edgeGain = (length - i) / fadeSamples;

      const scale = mode === 'soft-rain' ? 0.36 : 0.14;
      data[i] = brown * scale * edgeGain;
    }
  }
  return buffer;
}

class SoftMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private schedulerTimer: number | null = null;
  private progressTimer: number | null = null;
  private ambienceSource: AudioBufferSourceNode | null = null;
  private ambienceGain: GainNode | null = null;

  private activeTrack: SoftMusicComposition | null = null;
  private isPlaying = false;
  private targetVolume = 0.42;
  private stepIndex = 0;
  private nextStepTime = 0;
  private trackStartTime = 0;
  private cycleFinishedTriggered = false;

  private onProgressCb: ((ratio: number) => void) | null = null;
  private onCycleEndCb: (() => void) | null = null;

  public setCallbacks(
    onProgress: (ratio: number) => void,
    onCycleEnd: () => void
  ): void {
    this.onProgressCb = onProgress;
    this.onCycleEndCb = onCycleEnd;
  }

  private ensureGraph(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);

      // Gentle master safety compressor + soft warmth filter
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-18, ctx.currentTime);
      compressor.knee.setValueAtTime(24, ctx.currentTime);
      compressor.ratio.setValueAtTime(3, ctx.currentTime);
      compressor.attack.setValueAtTime(0.04, ctx.currentTime);
      compressor.release.setValueAtTime(0.35, ctx.currentTime);

      const masterFilter = ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.setValueAtTime(2600, ctx.currentTime);
      masterFilter.Q.setValueAtTime(0.5, ctx.currentTime);

      const dry = ctx.createGain();
      dry.gain.setValueAtTime(0.68, ctx.currentTime);

      const wet = ctx.createGain();
      wet.gain.setValueAtTime(0.46, ctx.currentTime);

      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.setValueAtTime(1450, ctx.currentTime);

      const convolver = ctx.createConvolver();
      convolver.buffer = createWarmReverbImpulse(ctx);

      dry.connect(masterFilter);
      wet.connect(reverbFilter);
      reverbFilter.connect(convolver);
      convolver.connect(masterFilter);

      masterFilter.connect(compressor);
      compressor.connect(master);
      master.connect(ctx.destination);

      this.masterGain = master;
      this.dryGain = dry;
      this.wetGain = wet;
    }
    return this.ctx;
  }

  private stopAmbience(): void {
    if (this.ambienceSource) {
      try {
        this.ambienceSource.stop();
        this.ambienceSource.disconnect();
      } catch {
        // Already stopped
      }
      this.ambienceSource = null;
    }
    if (this.ambienceGain) {
      try {
        this.ambienceGain.disconnect();
      } catch {
        // Ignore
      }
      this.ambienceGain = null;
    }
  }

  private startAmbience(track: SoftMusicComposition): void {
    this.stopAmbience();
    if (!this.ctx || !this.dryGain || track.ambience === 'none') return;

    const ctx = this.ctx;
    const buffer = createSoftAmbienceBuffer(ctx, track.ambience);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(
      track.ambience === 'soft-rain' ? 680 : 420,
      ctx.currentTime
    );
    filter.Q.setValueAtTime(0.55, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(
      track.ambience === 'soft-rain' ? 0.08 : 0.032,
      ctx.currentTime + 1.2
    );

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryGain);
    src.start(ctx.currentTime);

    this.ambienceSource = src;
    this.ambienceGain = gain;
  }

  private triggerSoftVoice(
    midi: number,
    startTime: number,
    durationSec: number,
    velocity: number,
    role: 'chord' | 'melody' | 'pad',
    style: SoftMusicComposition['instrument']
  ): void {
    if (!this.ctx || !this.dryGain || !this.wetGain) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);

    const voiceGain = ctx.createGain();
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.Q.setValueAtTime(0.6, startTime);

    const attack =
      role === 'pad'
        ? 1.15
        : style === 'ambient-pad'
        ? 0.9
        : style === 'music-box'
        ? 0.018
        : style === 'rhodes'
        ? 0.035
        : 0.055;

    const peakCutoff =
      style === 'music-box'
        ? 2100
        : role === 'melody'
        ? 1350
        : role === 'pad'
        ? 620
        : 920;

    toneFilter.frequency.setValueAtTime(peakCutoff, startTime);
    toneFilter.frequency.exponentialRampToValueAtTime(
      Math.max(240, peakCutoff * 0.48),
      startTime + durationSec
    );

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc2Gain = ctx.createGain();

    if (style === 'felt-piano') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      osc2Gain.gain.setValueAtTime(role === 'melody' ? 0.11 : 0.07, startTime);
    } else if (style === 'rhodes') {
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 3, startTime);
      // Warm bell-tine transient that fades quickly
      osc2Gain.gain.setValueAtTime(0.085, startTime);
      osc2Gain.gain.exponentialRampToValueAtTime(0.002, startTime + 0.35);
    } else if (style === 'music-box') {
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      osc2Gain.gain.setValueAtTime(role === 'melody' ? 0.16 : 0.05, startTime);
    } else {
      // ambient-pad
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc1.detune.setValueAtTime(-4, startTime);
      osc2.frequency.setValueAtTime(freq, startTime);
      osc2.detune.setValueAtTime(4, startTime);
      osc2Gain.gain.setValueAtTime(0.35, startTime);
    }

    const peakGain = Math.max(0.005, velocity);
    voiceGain.gain.setValueAtTime(0.0001, startTime);
    voiceGain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    voiceGain.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + Math.max(attack + 0.15, durationSec)
    );

    osc1.connect(toneFilter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(toneFilter);
    toneFilter.connect(voiceGain);

    voiceGain.connect(this.dryGain);
    voiceGain.connect(this.wetGain);

    const stopAt = startTime + durationSec + 0.08;
    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(stopAt);
    osc2.stop(stopAt);

    osc1.onended = () => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        osc2Gain.disconnect();
        toneFilter.disconnect();
        voiceGain.disconnect();
      } catch {
        // Ignore cleanup races
      }
    };
  }

  private scheduleStep(stepIdx: number, stepTime: number): void {
    const track = this.activeTrack;
    if (!track) return;

    const beatSec = 60 / track.tempoBpm;
    const eighthSec = beatSec / 2;
    const stepsPerChord = track.beatsPerChord * 2; // 8 eighth-notes per bar
    const totalCycleSteps = track.chords.length * stepsPerChord;

    const normalizedStep = stepIdx % totalCycleSteps;
    const chordIndex = Math.floor(normalizedStep / stepsPerChord);
    const stepInChord = normalizedStep % stepsPerChord;
    const chord = track.chords[chordIndex];

    // On downbeat of each bar, gently bloom the warm chord + subtle bass pad
    if (stepInChord === 0) {
      const chordDur = beatSec * track.beatsPerChord * 1.05;
      chord.forEach((note, idx) => {
        // Subtle human arpeggiation roll (28ms per finger)
        const humanOffset = idx * 0.032;
        const vel = idx === 0 ? 0.082 : 0.056;
        this.triggerSoftVoice(
          note,
          stepTime + humanOffset,
          chordDur,
          vel,
          idx === 0 ? 'pad' : 'chord',
          track.instrument
        );
      });
    } else if (
      stepInChord === 3 &&
      (track.instrument === 'felt-piano' || track.instrument === 'rhodes')
    ) {
      // Gentle broken-chord inner voice on beat 2.5
      const innerNote = chord[Math.min(2, chord.length - 1)];
      this.triggerSoftVoice(
        innerNote + 12,
        stepTime,
        beatSec * 1.9,
        0.034,
        'chord',
        track.instrument
      );
    }

    // Gentle upper melody note on select eighth steps
    const melodyNote = track.melody[normalizedStep % track.melody.length];
    if (melodyNote !== null && melodyNote !== undefined) {
      const melDur =
        track.instrument === 'music-box'
          ? eighthSec * 3.4
          : eighthSec * 4.2;
      this.triggerSoftVoice(
        melodyNote,
        stepTime + 0.012,
        melDur,
        track.instrument === 'music-box' ? 0.068 : 0.058,
        'melody',
        track.instrument
      );
    }
  }

  private runScheduler = (): void => {
    if (!this.ctx || !this.isPlaying || !this.activeTrack) return;
    const beatSec = 60 / this.activeTrack.tempoBpm;
    const eighthSec = beatSec / 2;
    const lookAheadSec = 0.28;

    while (this.nextStepTime < this.ctx.currentTime + lookAheadSec) {
      this.scheduleStep(this.stepIndex, this.nextStepTime);
      this.nextStepTime += eighthSec;
      this.stepIndex += 1;
    }
  };

  private runProgress = (): void => {
    if (!this.ctx || !this.isPlaying || !this.activeTrack) return;
    const elapsed = Math.max(0, this.ctx.currentTime - this.trackStartTime);
    const cycle = this.activeTrack.cycleSeconds;
    const ratio = Math.min(1, (elapsed % cycle) / cycle);
    this.onProgressCb?.(ratio);

    if (elapsed >= cycle && !this.cycleFinishedTriggered) {
      this.cycleFinishedTriggered = true;
      this.onCycleEndCb?.();
    } else if (elapsed % cycle < 1.5) {
      this.cycleFinishedTriggered = false;
    }
  };

  public async play(
    track: SoftMusicComposition,
    volume: number
  ): Promise<void> {
    const ctx = this.ensureGraph();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const trackChanged = this.activeTrack?.id !== track.id;
    this.activeTrack = track;
    this.targetVolume = Math.max(0, Math.min(1, volume));

    if (trackChanged || !this.isPlaying) {
      this.stepIndex = 0;
      this.nextStepTime = ctx.currentTime + 0.06;
      this.trackStartTime = ctx.currentTime;
      this.cycleFinishedTriggered = false;
      this.startAmbience(track);
    }

    this.isPlaying = true;
    this.setVolume(this.targetVolume, 450);

    if (this.schedulerTimer !== null) window.clearInterval(this.schedulerTimer);
    if (this.progressTimer !== null) window.clearInterval(this.progressTimer);

    this.runScheduler();
    this.schedulerTimer = window.setInterval(this.runScheduler, 110);
    this.progressTimer = window.setInterval(this.runProgress, 180);
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.progressTimer !== null) {
      window.clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.28);
    }
    window.setTimeout(() => {
      if (!this.isPlaying) {
        this.stopAmbience();
      }
    }, 300);
  }

  public setVolume(volume: number, fadeMs = 90): void {
    this.targetVolume = Math.max(0, Math.min(1, volume));
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const mapped = this.targetVolume * 0.85;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(
      Math.max(0.0001, mapped),
      now + fadeMs / 1000
    );
  }

  public resetCycle(): void {
    if (!this.ctx) return;
    this.stepIndex = 0;
    this.trackStartTime = this.ctx.currentTime;
    this.cycleFinishedTriggered = false;
    this.onProgressCb?.(0);
  }

  public dispose(): void {
    this.pause();
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}

export const softMusicEngine = new SoftMusicEngine();
