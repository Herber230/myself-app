import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { play } from './sounds.js';
import {
  CONCERT_MS,
  FACE_MS,
  RIDE_MS,
  TwoMonthsGame,
} from './two-months-game.js';

vi.mock('./sounds.js', () => ({ play: vi.fn() }));

const FIRST_SEVEN = [
  'Coffee',
  'Movies',
  'Gym',
  'Matcha',
  'Little tree',
  'Beach',
  'Mystery',
];

const button = (name: string) => screen.getByRole('button', { name });
const tap = (name: string) => fireEvent.click(button(name));
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

function setup() {
  const view = render(<TwoMonthsGame />);
  tap('Let’s plan something');
  const { container } = view;
  const faces = () =>
    [
      ...container.querySelectorAll(
        '.two-stop:not([data-leaving]) .two-pair .two-ghost',
      ),
    ].map(ghost => ghost.getAttribute('data-face'));
  const scene = () =>
    container.querySelector('.two-scene')?.getAttribute('data-stop');
  const notice = () => container.querySelector('.two-notice')?.textContent;
  return { ...view, faces, scene, notice };
}

/** Taps a plan and lets its stop play out. */
function visit(name: string) {
  tap(name);
  wait(RIDE_MS);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(play).mockClear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('the two-months game', () => {
  it('starts by its button, handing the focus to the game', () => {
    const { container, scene } = setup();
    expect(scene()).toBe('start');
    expect(screen.getByText('Where to first?')).toBeTruthy();
    expect(screen.getByText('Stop 0 of 8')).toBeTruthy();
    expect(container.querySelectorAll('.two-plan')).toHaveLength(8);
    expect(document.activeElement?.textContent).toBe('Our plans');
    // The ghosts are still in the car.
    expect(screen.queryByRole('button', { name: /ghosts/ })).toBe(null);
  });

  it('drives to a plan and plays it out before the next', () => {
    const { container, scene } = setup();
    tap('Coffee');
    expect(scene()).toBe('coffee');
    expect(screen.getByText('Coffee and cake')).toBeTruthy();
    expect(screen.getByText('Stop 1 of 8')).toBeTruthy();
    // Too soon: the coffee is still on.
    tap('Movies');
    expect(scene()).toBe('coffee');
    wait(RIDE_MS);
    tap('Movies');
    expect(scene()).toBe('movies');
    expect(container.querySelectorAll('.two-stop')).toHaveLength(2);
    expect(container.querySelectorAll('[data-leaving]')).toHaveLength(1);
    expect(container.querySelectorAll('.two-lamp[data-on]')).toHaveLength(2);
  });

  it('goes back to a plan without counting it twice', () => {
    const { scene } = setup();
    visit('Coffee');
    visit('Gym');
    visit('Coffee');
    expect(scene()).toBe('coffee');
    expect(screen.getByText('Stop 2 of 8')).toBeTruthy();
  });

  it('keeps the concert for last, saying how many plans are left', () => {
    const { notice, scene } = setup();
    tap('Concert');
    expect(notice()).toBe('Save this one for last. 7 plans to go.');
    expect(button('Concert').getAttribute('data-refused')).toBe('odd');
    tap('Concert');
    expect(button('Concert').getAttribute('data-refused')).toBe('even');
    expect(scene()).toBe('start');
    expect(play).toHaveBeenLastCalledWith('locked');
    FIRST_SEVEN.slice(0, 6).forEach(visit);
    tap('Concert');
    expect(notice()).toBe('Save this one for last. 1 plan to go.');
  });

  it('cheers halfway, and when the concert opens', () => {
    const { notice } = setup();
    FIRST_SEVEN.slice(0, 4).forEach(visit);
    expect(notice()).toBe('Halfway there. Keep going!');
    // Not again for a plan already seen.
    visit('Coffee');
    expect(notice()).toBe('');
    FIRST_SEVEN.slice(4).forEach(visit);
    expect(notice()).toBe('The last stop is open!');
    expect(button('Concert').hasAttribute('data-ready')).toBe(true);
  });

  it('drives on from the concert to the stop nobody planned, and again', () => {
    const { notice, scene } = setup();
    FIRST_SEVEN.forEach(visit);
    tap('Concert');
    expect(play).toHaveBeenLastCalledWith('concert');
    wait(RIDE_MS);
    expect(notice()).toBe('Wait… there’s one more stop.');
    // Nowhere else to go now.
    tap('Coffee');
    expect(scene()).toBe('concert');
    wait(CONCERT_MS - RIDE_MS);
    expect(document.activeElement?.textContent).toBe('One more stop');
    expect(screen.getByText('Traffic had other plans.')).toBeTruthy();
    expect(screen.getByText('It was always about you.')).toBeTruthy();
    expect(play).toHaveBeenLastCalledWith('finale');

    tap('Play again');
    tap('Let’s plan something');
    expect(screen.getByText('Stop 0 of 8')).toBeTruthy();
    expect(scene()).toBe('start');
  });

  it('honks, and gives the ghosts another face for a moment', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { container, faces } = setup();
    tap('Honk the horn');
    expect(container.querySelector('[data-honked]')).not.toBe(null);
    expect(play).toHaveBeenLastCalledWith('honk');
    visit('Matcha');
    expect(faces()).toEqual(['love', 'yuck']);
    tap('Say hi to the ghosts');
    expect(faces()).toEqual(['wow', 'wow']);
    wait(FACE_MS);
    expect(faces()).toEqual(['love', 'yuck']);
  });

  it('turns the sound off and on', () => {
    setup();
    vi.mocked(play).mockClear();
    tap('Turn sound off');
    tap('Honk the horn');
    expect(play).not.toHaveBeenCalled();
    tap('Turn sound on');
    tap('Honk the horn');
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('stops the drive once gone: no ending plays to nobody', () => {
    const { unmount } = setup();
    FIRST_SEVEN.forEach(visit);
    tap('Concert');
    tap('Say hi to the ghosts');
    vi.mocked(play).mockClear();
    unmount();
    vi.advanceTimersByTime(CONCERT_MS);
    expect(play).not.toHaveBeenCalled();
  });
});
