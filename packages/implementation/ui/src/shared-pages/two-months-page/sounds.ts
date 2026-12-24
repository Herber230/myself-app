/**
 * The page's sounds, each a few synthesized notes: no recording, and nobody's
 * song. The context is made on the first sound, which always follows a tap,
 * as browsers ask.
 */

interface Note {
  pitch: number;
  /** Seconds from now. */
  at: number;
  length: number;
  type?: OscillatorType;
  volume?: number;
}

export type Sound = 'stop' | 'locked' | 'honk' | 'hello' | 'concert' | 'finale';

const beat = (at: number): Note[] => [
  { pitch: 70, at, length: 0.16, volume: 0.6 },
  { pitch: 220, at: at + 0.22, length: 0.1, type: 'triangle' },
  { pitch: 277, at: at + 0.33, length: 0.1, type: 'triangle' },
];

const SOUNDS: Record<Sound, readonly Note[]> = {
  stop: [
    { pitch: 440, at: 0, length: 0.14 },
    { pitch: 660, at: 0.1, length: 0.22 },
  ],
  locked: [
    { pitch: 200, at: 0, length: 0.1, type: 'triangle' },
    { pitch: 160, at: 0.11, length: 0.16, type: 'triangle' },
  ],
  honk: [
    { pitch: 370, at: 0, length: 0.12, type: 'square', volume: 0.08 },
    { pitch: 466, at: 0, length: 0.12, type: 'square', volume: 0.08 },
    { pitch: 370, at: 0.18, length: 0.24, type: 'square', volume: 0.08 },
    { pitch: 466, at: 0.18, length: 0.24, type: 'square', volume: 0.08 },
  ],
  hello: [
    { pitch: 740, at: 0, length: 0.1 },
    { pitch: 988, at: 0.08, length: 0.16 },
  ],
  concert: [0, 0.5, 1, 1.5, 2, 2.5].flatMap(beat),
  finale: [
    { pitch: 330, at: 0, length: 0.9 },
    { pitch: 415, at: 0.3, length: 0.9 },
    { pitch: 494, at: 0.6, length: 1.4 },
  ],
};

let context: AudioContext | undefined;

export function play(sound: Sound) {
  try {
    context ??= new AudioContext();
    const now = context.currentTime;
    for (const note of SOUNDS[sound]) {
      const { pitch, at, length, type = 'sine', volume = 0.25 } = note;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(pitch, now + at);
      gain.gain.setValueAtTime(0.0001, now + at);
      gain.gain.exponentialRampToValueAtTime(volume, now + at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
      osc.connect(gain).connect(context.destination);
      osc.start(now + at);
      osc.stop(now + at + length + 0.02);
    }
  } catch {
    // No sound is fine: every answer also shows.
  }
}
