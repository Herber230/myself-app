import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import TwoMonthsPage, { metadata } from './page';

describe('the two-months page', () => {
  it('renders the shared page, from its opening line', () => {
    render(<TwoMonthsPage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Two months in, and I keep catching myself making plans. With you.',
    );
  });

  it('is reached by its link alone: out of search, at its own address', () => {
    expect(metadata.title).toBe('Two months');
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.alternates?.canonical).toBe('/for/spooky/two-months/');
  });
});
