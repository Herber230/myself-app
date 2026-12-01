import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { SiteSearchCopy } from './copy.js';
import SearchDialog from './search-dialog.js';
import type { SearchHit, SearchIndex } from './search-index.js';

const load = vi.fn<(url: string) => Promise<SearchIndex>>();
const ask =
  vi.fn<(index: SearchIndex, query: string) => Promise<SearchHit[]>>();

vi.mock('./search-index.js', () => ({
  loadSearchIndex: (url: string) => load(url),
  searchIndex: (index: SearchIndex, query: string) => ask(index, query),
}));

const COPY: SiteSearchCopy = {
  label: 'Search',
  shortcut: 'Press / to search',
  placeholder: 'Posts, projects',
  close: 'Close search',
  loading: 'Loading…',
  failed: 'Search could not load.',
  prompt: 'Type to search the site.',
  empty: 'Nothing matches “{{query}}”.',
  countOne: '{{n}} result',
  countOther: '{{n}} results',
};

const INDEX: SearchIndex = { search: () => Promise.resolve({ results: [] }) };

const hit = (title: string, kind?: string): SearchHit => ({
  url: `/en/${title}/`,
  title,
  kind,
  excerpt: [
    { text: 'about ', marked: false },
    { text: title, marked: true },
  ],
});

beforeAll(() => {
  // jsdom has `<dialog>` but no modal behaviour.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
  };
});

beforeEach(() => {
  load.mockReset();
  ask.mockReset();
  load.mockResolvedValue(INDEX);
  ask.mockResolvedValue([]);
});

const dialog = () => screen.getByRole('dialog', { hidden: true });
const field = () => screen.getByRole('searchbox', { hidden: true });
const status = () => screen.getByRole('status', { hidden: true });

const dialogAt = (request: number, indexUrl = '/pagefind/') => (
  <SearchDialog copy={COPY} indexUrl={indexUrl} request={request} />
);

async function openSearch() {
  render(dialogAt(1));
  await waitFor(() => expect(status().textContent).toBe(COPY.prompt));
}

describe('SearchDialog', () => {
  it('opens on each request, loading the index the first time only', async () => {
    const { rerender } = render(dialogAt(1, '/elsewhere/'));
    expect(dialog().hasAttribute('open')).toBe(true);
    expect(status().textContent).toBe(COPY.loading);
    expect(document.activeElement).toBe(field());
    await waitFor(() => expect(status().textContent).toBe(COPY.prompt));

    // Another request while it is open: it stays as it is.
    rerender(dialogAt(2, '/elsewhere/'));
    expect(dialog().hasAttribute('open')).toBe(true);
    fireEvent.click(
      screen.getByRole('button', { name: 'Close search', hidden: true }),
    );
    expect(dialog().hasAttribute('open')).toBe(false);
    rerender(dialogAt(3, '/elsewhere/'));
    expect(dialog().hasAttribute('open')).toBe(true);
    expect(load).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledWith('/elsewhere/');
  });

  it('shows what the index answers, its matches marked', async () => {
    ask.mockResolvedValue([hit('React', 'Technology'), hit('RxJS')]);
    await openSearch();
    fireEvent.change(field(), { target: { value: ' r ' } });
    await waitFor(() => expect(status().textContent).toBe('2 results'));
    expect(ask).toHaveBeenCalledWith(INDEX, 'r');

    const links = screen.getAllByRole('link', { hidden: true });
    expect(links.map(link => link.getAttribute('href'))).toEqual([
      '/en/React/',
      '/en/RxJS/',
    ]);
    expect(screen.getByText('Technology')).toBeTruthy();
    expect(dialog().querySelectorAll('mark')[0]?.textContent).toBe('React');
  });

  it('counts one result, and says when there are none', async () => {
    ask.mockResolvedValueOnce([hit('React')]).mockResolvedValueOnce([]);
    await openSearch();
    fireEvent.change(field(), { target: { value: 'react' } });
    await waitFor(() => expect(status().textContent).toBe('1 result'));
    fireEvent.change(field(), { target: { value: 'zzz' } });
    await waitFor(() =>
      expect(status().textContent).toBe('Nothing matches “zzz”.'),
    );
    fireEvent.change(field(), { target: { value: '' } });
    expect(status().textContent).toBe(COPY.prompt);
  });

  it('says so when the index cannot load', async () => {
    load.mockRejectedValue(new Error('offline'));
    const { rerender } = render(dialogAt(1));
    await waitFor(() => expect(status().textContent).toBe(COPY.failed));
    fireEvent.change(field(), { target: { value: 'react' } });
    expect(ask).not.toHaveBeenCalled();

    // Closed and opened again, it tries once more.
    load.mockResolvedValue(INDEX);
    dialog().removeAttribute('open');
    rerender(dialogAt(2));
    await waitFor(() => expect(load).toHaveBeenCalledTimes(2));
  });

  it('says so when a query fails', async () => {
    ask.mockRejectedValue(new Error('broken'));
    await openSearch();
    fireEvent.change(field(), { target: { value: 'react' } });
    await waitFor(() => expect(status().textContent).toBe(COPY.failed));
  });

  it('asks only for the query the visitor stopped on', async () => {
    await openSearch();
    fireEvent.change(field(), { target: { value: 're' } });
    fireEvent.change(field(), { target: { value: 'rea' } });
    await waitFor(() => expect(ask).toHaveBeenCalledTimes(1));
    expect(ask).toHaveBeenCalledWith(INDEX, 'rea');
  });

  it('drops an answer that arrives after the query moved on', async () => {
    let answer: (hits: SearchHit[]) => void = () => undefined;
    ask.mockReturnValueOnce(
      new Promise(resolve => {
        answer = resolve;
      }),
    );
    await openSearch();
    fireEvent.change(field(), { target: { value: 'react' } });
    await waitFor(() => expect(ask).toHaveBeenCalledTimes(1));
    fireEvent.change(field(), { target: { value: '' } });
    await act(async () => {
      answer([hit('React')]);
      await Promise.resolve();
    });
    expect(status().textContent).toBe(COPY.prompt);
  });

  it('moves between the field and the results with the arrow keys', async () => {
    ask.mockResolvedValue([hit('React'), hit('RxJS')]);
    await openSearch();
    fireEvent.change(field(), { target: { value: 'r' } });
    await waitFor(() => expect(status().textContent).toBe('2 results'));
    const [first, second] = screen.getAllByRole('link', { hidden: true });

    field().focus();
    fireEvent.keyDown(field(), { key: 'ArrowUp' });
    expect(document.activeElement).toBe(field());
    fireEvent.keyDown(field(), { key: 'ArrowDown' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first as HTMLElement, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(second);
    fireEvent.keyDown(second as HTMLElement, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(second);
    fireEvent.keyDown(second as HTMLElement, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first as HTMLElement, { key: 'Enter' });
    expect(document.activeElement).toBe(first);
  });

  it('closes on a click on the backdrop, not inside the panel', async () => {
    await openSearch();
    fireEvent.click(field());
    expect(dialog().hasAttribute('open')).toBe(true);
    fireEvent.click(dialog());
    expect(dialog().hasAttribute('open')).toBe(false);
  });
});
