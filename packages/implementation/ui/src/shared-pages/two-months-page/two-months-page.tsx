import { TwoMonthsGame } from './two-months-game.js';

/**
 * `/for/spooky/two-months/`: a small game about the plans ahead. Each plan
 * she taps is a stop the car drives to; the concert is always the last, and
 * one stop nobody planned comes after it. A shared page: English only,
 * reached by its link alone, and dressed in its own palette
 * (`two-months.css`).
 */
export function TwoMonthsPageView() {
  return (
    <main className="two-months-page">
      <TwoMonthsGame />
    </main>
  );
}
