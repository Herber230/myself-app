import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { SiteSearchCopy } from './copy.js';
import {
  openSiteSearch,
  SiteSearch,
  SiteSearchMenuItem,
} from './site-search.js';

/** The dialog, standing in for the lazy module: it shows each request. */
vi.mock('./search-dialog.js', () => ({
  default: ({ request, indexUrl }: { request: number; indexUrl: string }) => (
    <p data-testid="dialog">{`${String(request)} ${indexUrl}`}</p>
  ),
}));

const COPY: SiteSearchCopy = {
  label: 'Search',
  shortcut: 'Press / to search',
  placeholder: '',
  close: '',
  loading: '',
  failed: '',
  prompt: '',
  empty: '',
  countOne: '',
  countOther: '',
};

const requests = async () =>
  (await screen.findByTestId('dialog')).textContent?.split(' ')[0];

describe('SiteSearch', () => {
  it('loads no dialog until someone asks to search', async () => {
    render(<SiteSearch copy={COPY} indexUrl="/elsewhere/" />);
    const button = screen.getByRole('button', { name: 'Search' });
    expect(button.getAttribute('title')).toBe(COPY.shortcut);
    expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    expect(screen.queryByTestId('dialog')).toBeNull();

    fireEvent.click(button);
    expect((await screen.findByTestId('dialog')).textContent).toBe(
      '1 /elsewhere/',
    );
    fireEvent.click(button);
    expect(await requests()).toBe('2');
  });

  it('opens on / and on Ctrl+K or ⌘K, but not while typing', async () => {
    render(
      <>
        <input aria-label="elsewhere" />
        <SiteSearch copy={COPY} />
      </>,
    );
    const elsewhere = screen.getByRole('textbox', { name: 'elsewhere' });
    fireEvent.keyDown(elsewhere, { key: '/' });
    fireEvent.keyDown(window, { key: 'a' });
    expect(screen.queryByTestId('dialog')).toBeNull();

    fireEvent.keyDown(window, { key: '/' });
    expect(await requests()).toBe('1');
    fireEvent.keyDown(window, { key: 'K', ctrlKey: true });
    expect(await requests()).toBe('2');
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    expect(await requests()).toBe('3');
  });

  it('treats an editable region as typing too', () => {
    render(
      <>
        <div contentEditable aria-label="note" role="textbox" />
        <SiteSearch copy={COPY} />
      </>,
    );
    const note = screen.getByRole('textbox', { name: 'note' });
    Object.defineProperty(note, 'isContentEditable', { value: true });
    fireEvent.keyDown(note, { key: '/' });
    expect(screen.queryByTestId('dialog')).toBeNull();
  });

  it('opens when the menu asks, and stops listening once gone', async () => {
    const { unmount } = render(<SiteSearch copy={COPY} />);
    openSiteSearch();
    expect(await requests()).toBe('1');
    unmount();
    expect(() => openSiteSearch()).not.toThrow();
  });
});

describe('SiteSearchMenuItem', () => {
  it('closes the menu and asks search to open', async () => {
    render(
      <>
        <details open data-testid="menu">
          <summary>Menu</summary>
          <SiteSearchMenuItem label="Search" />
        </details>
        <SiteSearch copy={COPY} />
      </>,
    );
    const [item] = screen.getAllByRole('button', { name: 'Search' });
    fireEvent.click(item as HTMLElement);
    expect(screen.getByTestId('menu').hasAttribute('open')).toBe(false);
    expect(await requests()).toBe('1');
  });

  it('works outside a menu too', async () => {
    render(
      <>
        <SiteSearchMenuItem label="Find" />
        <SiteSearch copy={COPY} />
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Find' }));
    expect(await requests()).toBe('1');
  });
});
