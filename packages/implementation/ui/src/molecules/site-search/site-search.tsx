'use client';

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';

import { NavIcon } from '../../atoms/nav-icon/nav-icon.js';
import type { SiteSearchCopy } from './copy.js';

export type { SiteSearchCopy } from './copy.js';

/** The dialog, fetched the first time someone asks to search. */
const SearchDialog = lazy(() => import('./search-dialog.js'));

/** Asks the page's `SiteSearch` to open, from anywhere: the menu's entry. */
const OPEN_EVENT = 'site-search:open';

export const openSiteSearch = () => window.dispatchEvent(new Event(OPEN_EVENT));

const subscribe = () => () => undefined;

/** Rendered only once the page runs scripts: without them nothing searches. */
const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

/** The trigger matches the bar's other buttons (`NavMenu`'s summary). */
const TRIGGER =
  'site-search-trigger focus-ring h-8 cursor-pointer items-center gap-3xs rounded-md border border-transparent bg-transparent px-2xs text-step-sm font-medium text-content transition-[background-color,border-color] duration-(--duration-fast,150ms) hover:border-border hover:bg-[color-mix(in_srgb,var(--color-content)_6%,transparent)]';

/** Typing `/` in a field types a slash; it opens search everywhere else. */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/**
 * Search across the site's posts, projects, decisions and technologies
 * (ADR 0029): a button in the bar on a wide screen, an entry in the menu on a
 * narrow one (`SiteSearchMenuItem`), `/` or ⌘K/Ctrl+K anywhere, and a dialog
 * over the Pagefind index the build writes beside the export.
 *
 * This module is what every page carries, so it holds only the trigger: the
 * dialog and its index arrive on the first request to open.
 */
export function SiteSearch({
  copy,
  indexUrl = '/pagefind/',
}: {
  copy: SiteSearchCopy;
  /** Where the build wrote the index; a test points it elsewhere. */
  indexUrl?: string;
}) {
  const hydrated = useHydrated();
  const [request, setRequest] = useState(0);
  const open = useCallback(() => setRequest(count => count + 1), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const command =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      const slash = event.key === '/' && !isTyping(event.target);
      if (command || slash) {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_EVENT, open);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_EVENT, open);
    };
  }, [open]);

  if (!hydrated)
    return (
      <span
        aria-hidden="true"
        className="site-search-trigger nav-menu-placeholder"
      />
    );
  return (
    <>
      <button
        type="button"
        className={TRIGGER}
        title={copy.shortcut}
        aria-haspopup="dialog"
        onClick={open}
      >
        <NavIcon name="search" />
        <span className="sr-only">{copy.label}</span>
      </button>
      {request > 0 && (
        <Suspense fallback={null}>
          <SearchDialog copy={copy} indexUrl={indexUrl} request={request} />
        </Suspense>
      )}
    </>
  );
}

/**
 * Search as a row of the narrow screen's menu, where the bar has no room for
 * another button: it closes the menu and asks `SiteSearch` to open.
 */
export function SiteSearchMenuItem({ label }: { label: string }) {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return (
    <button
      type="button"
      className="site-nav-link site-search-menu-item"
      aria-haspopup="dialog"
      onClick={event => {
        event.currentTarget.closest('details')?.removeAttribute('open');
        openSiteSearch();
      }}
    >
      <NavIcon name="search" />
      {label}
    </button>
  );
}
