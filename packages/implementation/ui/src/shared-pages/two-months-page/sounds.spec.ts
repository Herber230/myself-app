import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const param = () => ({
  setValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
});

/** Enough of `AudioContext` to record the waves played. */
function fakeAudio() {
  const waves: string[] = [];
  const created = vi.fn();
  vi.stubGlobal(
    'AudioContext',
    class {
      currentTime = 0;
      destination = {};
      constructor() {
        created();
      }
      createGain() {
        return { gain: param(), connect: (next: unknown) => next };
      }
      createOscillator() {
        return {
          type: '',
          frequency: param(),
          connect: (next: unknown) => next,
          start() {
            waves.push(this.type);
          },
          stop: vi.fn(),
        };
      }
    },
  );
  return { waves, created };
}

// The module keeps its context: each test takes a fresh one.
beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

describe('the page’s sounds', () => {
  it('plays each sound’s notes over one context', async () => {
    const { waves, created } = fakeAudio();
    const { play } = await import('./sounds.js');
    play('stop');
    expect(waves).toEqual(['sine', 'sine']);
    play('honk');
    expect(waves.slice(2)).toEqual(['square', 'square', 'square', 'square']);
    expect(created).toHaveBeenCalledTimes(1);
  });

  it('stays quiet where sound cannot play', async () => {
    vi.stubGlobal(
      'AudioContext',
      class {
        constructor() {
          throw new Error('no audio here');
        }
      },
    );
    const { play } = await import('./sounds.js');
    expect(() => play('stop')).not.toThrow();
  });
});
