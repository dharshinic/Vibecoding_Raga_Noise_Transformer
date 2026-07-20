import * as Tone from 'tone';
import { type Raga, getCurrentRaga } from './ragaData';

export class AudioEngine {
  private melodySynth: Tone.Synth;
  private droneSynth1: Tone.FMSynth;
  private droneSynth2: Tone.FMSynth;
  private reverb: Tone.Reverb;
  private delay: Tone.PingPongDelay;
  private meter: Tone.Meter;
  private mic: Tone.UserMedia;
  private loop: Tone.Loop;

  private isPlaying: boolean = false;
  private currentRaga: Raga;
  private noiseLevel: number = 0;
  private onNoiseUpdate?: (level: number) => void;

  constructor() {
    this.currentRaga = getCurrentRaga();

    // Reverb and Delay for meditative atmosphere
    this.reverb = new Tone.Reverb({ decay: 5, wet: 0.6 });
    this.delay = new Tone.PingPongDelay({ delayTime: "4n", feedback: 0.3, wet: 0.3 });
    
    // Melody Synth (Flute/Plucked hybrid)
    this.melodySynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.1,
        decay: 0.2,
        sustain: 0.8,
        release: 2,
      }
    }).chain(this.delay, this.reverb, Tone.Destination);

    // Drone Synths (Tanpura emulation)
    this.droneSynth1 = new Tone.FMSynth({
      harmonicity: 0.5,
      modulationIndex: 2,
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 2, decay: 0, sustain: 1, release: 2 },
      modulation: { type: 'sine' }
    }).chain(this.reverb, Tone.Destination);
    this.droneSynth1.volume.value = -20;

    this.droneSynth2 = new Tone.FMSynth({
      harmonicity: 1.5,
      modulationIndex: 1.5,
      oscillator: { type: 'triangle' },
      envelope: { attack: 2, decay: 0, sustain: 1, release: 2 },
      modulation: { type: 'square' }
    }).chain(this.reverb, Tone.Destination);
    this.droneSynth2.volume.value = -22;

    // Mic setup
    this.mic = new Tone.UserMedia();
    this.meter = new Tone.Meter();
    this.mic.connect(this.meter);

    // Generation Loop
    this.loop = new Tone.Loop(this.generateNextNote, '8n');
  }

  public setOnNoiseUpdate = (callback: (level: number) => void) => {
    this.onNoiseUpdate = callback;
  }

  public getCurrentRaga = () => this.currentRaga;
  public getIsPlaying = () => this.isPlaying;

  public async start() {
    if (this.isPlaying) return;
    
    await Tone.start();
    try {
      await this.mic.open();
    } catch (e) {
      console.error("Mic error:", e);
      alert("Microphone access is required to transform noise into Ragas.");
      return;
    }

    // Start drones
    const root = this.currentRaga.rootNote;
    const fifth = Tone.Frequency(root).transpose(7).toNote();
    this.droneSynth1.triggerAttack(root);
    this.droneSynth2.triggerAttack(fifth);

    Tone.Transport.start();
    this.loop.start(0);
    this.isPlaying = true;

    // Start monitoring noise
    this.monitorNoise();
  }

  public stop() {
    if (!this.isPlaying) return;
    this.mic.close();
    this.droneSynth1.triggerRelease();
    this.droneSynth2.triggerRelease();
    this.loop.stop();
    Tone.Transport.stop();
    this.isPlaying = false;
  }

  private monitorNoise = () => {
    if (!this.isPlaying) return;
    
    // Meter returns dB, usually between -100 and 0.
    const levelDb = this.meter.getValue();
    let level = 0;
    if (typeof levelDb === 'number') {
        // Map roughly -60dB to 0dB to a 0-1 scale
        level = Math.max(0, Math.min(1, (levelDb + 60) / 60));
    } else {
        // if array, take first value
        level = Math.max(0, Math.min(1, (levelDb[0] + 60) / 60));
    }
    
    // Smooth out the noise level (simple low-pass)
    this.noiseLevel = this.noiseLevel * 0.8 + level * 0.2;
    
    if (this.onNoiseUpdate) {
      this.onNoiseUpdate(this.noiseLevel);
    }

    // Adjust tempo based on noise (faster when noisier)
    // Base tempo 60 BPM, max tempo 180 BPM
    const targetBpm = 60 + (this.noiseLevel * 120);
    Tone.Transport.bpm.rampTo(targetBpm, 0.5);

    requestAnimationFrame(this.monitorNoise);
  }

  private generateNextNote = (time: number) => {
    // Determine note density based on noise.
    // If quiet, play rarely (long pauses). If noisy, play densely.
    const playProbability = 0.2 + (this.noiseLevel * 0.7);
    
    if (Math.random() > playProbability) return;

    const scale = this.currentRaga.scale;
    
    // Add some organic variation to velocity
    const velocity = 0.5 + (Math.random() * 0.5 * this.noiseLevel);

    const index = Math.floor(Math.random() * scale.length);
    const note = scale[index];

    // Note duration based on noise
    const duration = this.noiseLevel > 0.6 ? '16n' : (this.noiseLevel > 0.3 ? '8n' : '4n');
    
    this.melodySynth.triggerAttackRelease(note, duration, time, velocity);
  }
}
