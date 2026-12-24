import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CarRear, CarSide, CarTop } from './cars.js';
import { STOPS } from './copy.js';
import { type Face, Ghost } from './ghost.js';
import { Scenery, StopIcon } from './scenery.js';

const FACES: readonly Face[] = [
  'happy',
  'wow',
  'love',
  'wink',
  'yuck',
  'effort',
];

describe('the page’s drawings', () => {
  it('tells the two ghosts apart, whatever their face', () => {
    for (const face of FACES) {
      const { container } = render(
        <svg>
          <Ghost who="her" face={face} />
          <Ghost who="me" face={face} />
        </svg>,
      );
      const [her, me] = container.querySelectorAll('.two-ghost');
      expect(her?.querySelector('.two-star')).not.toBe(null);
      expect(her?.querySelector('.two-cap')).toBe(null);
      expect(me?.querySelector('.two-cap')).not.toBe(null);
      expect(me?.getAttribute('data-face')).toBe(face);
    }
  });

  it('draws the car from its side, with both riders and two wheels', () => {
    const { container } = render(
      <svg>
        <CarSide />
      </svg>,
    );
    expect(container.querySelectorAll('.two-wheel')).toHaveLength(2);
    expect(container.querySelectorAll('.two-riders .two-ghost')).toHaveLength(
      2,
    );
  });

  it('draws the car from above, and from behind with three bars a side', () => {
    const { container } = render(
      <svg>
        <CarTop />
        <CarRear />
      </svg>,
    );
    const bars = [...container.querySelectorAll('.two-bar')];
    expect(bars.map(bar => bar.getAttribute('data-bar'))).toEqual([
      '0',
      '1',
      '2',
    ]);
    expect(bars.every(bar => bar.querySelectorAll('path').length === 2)).toBe(
      true,
    );
    expect(container.querySelector('.two-plate-text')?.textContent).toBe(
      '2 MONTHS',
    );
  });

  it('gives every stop its icon, hidden, and its scene with both ghosts', () => {
    for (const stop of STOPS) {
      const { container } = render(
        <>
          <StopIcon stop={stop} />
          <svg>
            <Scenery stop={stop} />
          </svg>
        </>,
      );
      const icon = container.querySelector('.two-icon');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      expect(icon?.childElementCount).toBeGreaterThan(0);
      expect(container.querySelectorAll('.two-pair .two-ghost')).toHaveLength(
        2,
      );
    }
  });

  it('makes a face at the matcha, unless a tap gives it another', () => {
    const faces = (face?: Face) => {
      const { container } = render(
        <svg>
          <Scenery stop="matcha" face={face} />
        </svg>,
      );
      return [...container.querySelectorAll('.two-ghost')].map(ghost =>
        ghost.getAttribute('data-face'),
      );
    };
    expect(faces()).toEqual(['love', 'yuck']);
    expect(faces('wink')).toEqual(['wink', 'wink']);
  });
});
