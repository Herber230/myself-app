import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TWO_MONTHS_COPY } from './copy.js';
import { TwoMonthsPageView } from './two-months-page.js';

describe('the two-months page', () => {
  it('is one main landmark, holding the game from its opening', () => {
    render(<TwoMonthsPageView />);
    const main = screen.getByRole('main');
    expect(main.classList.contains('two-months-page')).toBe(true);
    expect(
      screen.getByRole('button', { name: TWO_MONTHS_COPY.intro.start }),
    ).toBeTruthy();
  });
});
