'use client';

import {
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { NavIcon } from '../../atoms/nav-icon/nav-icon.js';
import type { SiteSearchCopy } from './copy.js';
import {
  loadSearchIndex,
  type SearchHit,
  type SearchIndex,
  searchIndex,
} from './search-index.js';

/** Where the index stands: not asked for, coming, ready, or unreachable. */
type IndexState = 'unloaded' | 'loading' | 'ready' | 'failed';

/** The answer to a query, kept with the query it answers. */
interface Answer {
  readonly query: string;
  readonly hits: readonly SearchHit[];
}

/** How long typing pauses before the index is asked. */
const DEBOUNCE_MS = 120;

/** Puts a value in for the copy's one `{{name}}`. */
const fill = (template: string, name: string, value: string) =>
  template.replaceAll(`{{${name}}}`, value);

/**
 * The search dialog itself (ADR 0029), loaded by `SiteSearch` on the first
 * request to open it, so a page that never searches never downloads it.
 *
 * Each new `request` opens it. Its first open loads the Pagefind index, which
 * answers in the page's language: Pagefind reads `<html lang>`.
 */
export default function SearchDialog({
  copy,
  indexUrl,
  request,
}: {
  copy: SiteSearchCopy;
  /** Where the build wrote the index. */
  indexUrl: string;
  /** Counts the requests to open; each new one opens the dialog. */
  request: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const index = useRef<SearchIndex | null>(null);
  // Set when the load starts, so opening again before it lands asks once.
  const requested = useRef(false);
  const [query, setQuery] = useState('');
  const [indexState, setIndexState] = useState<IndexState>('unloaded');
  const [answer, setAnswer] = useState<Answer | null>(null);
  const titleId = useId();
  const statusId = useId();

  useEffect(() => {
    // Set: an effect runs after the dialog it belongs to is in the document.
    const element = dialog.current as HTMLDialogElement;
    if (element.open) return;
    element.showModal();
    input.current?.focus();
    if (!requested.current) {
      requested.current = true;
      setIndexState('loading');
      loadSearchIndex(indexUrl).then(
        loaded => {
          index.current = loaded;
          setIndexState('ready');
        },
        () => {
          // The next open tries again: a dropped connection is not forever.
          requested.current = false;
          setIndexState('failed');
        },
      );
    }
  }, [request, indexUrl]);

  useEffect(() => {
    const loaded = index.current;
    const text = query.trim();
    if (indexState !== 'ready' || loaded === null || text === '') return;
    let current = true;
    const timer = setTimeout(() => {
      searchIndex(loaded, text).then(
        hits => current && setAnswer({ query: text, hits }),
        () => current && setIndexState('failed'),
      );
    }, DEBOUNCE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, indexState]);

  // The last answer stays while the next one is asked for, so the list does
  // not blink on every key; an empty field shows none.
  const shown = query.trim() === '' ? null : answer;

  const close = () => dialog.current?.close();

  // Arrow keys move between the field and the results, as in any listbox-ish
  // search; Tab still walks the dialog in order.
  const onDialogKey = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    // In document order: the field first, then each result.
    const stops = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'input[type="search"], .site-search-hit a',
      ),
    );
    const at = stops.indexOf(document.activeElement as HTMLElement);
    const next = at + (event.key === 'ArrowDown' ? 1 : -1);
    if (next >= 0 && next < stops.length) {
      event.preventDefault();
      stops[next]?.focus();
    }
  };

  const message =
    indexState === 'loading'
      ? copy.loading
      : indexState === 'failed'
        ? copy.failed
        : shown === null
          ? copy.prompt
          : shown.hits.length === 0
            ? fill(copy.empty, 'query', shown.query)
            : fill(
                shown.hits.length === 1 ? copy.countOne : copy.countOther,
                'n',
                String(shown.hits.length),
              );

  return (
    <dialog
      ref={dialog}
      className="site-search"
      aria-labelledby={titleId}
      onKeyDown={onDialogKey}
      onClick={event => {
        // A click on the backdrop lands on the dialog itself.
        if (event.target === dialog.current) close();
      }}
    >
      <div className="site-search-panel">
        <div className="site-search-field">
          <NavIcon name="search" />
          <label id={titleId} className="sr-only" htmlFor={`${titleId}-q`}>
            {copy.label}
          </label>
          <input
            ref={input}
            id={`${titleId}-q`}
            type="search"
            value={query}
            placeholder={copy.placeholder}
            autoComplete="off"
            spellCheck={false}
            aria-describedby={statusId}
            onChange={event => setQuery(event.target.value)}
          />
          <button
            type="button"
            className="site-search-close focus-ring"
            onClick={close}
          >
            <NavIcon name="close" />
            <span className="sr-only">{copy.close}</span>
          </button>
        </div>
        <p id={statusId} className="site-search-status" role="status">
          {message}
        </p>
        {shown !== null && shown.hits.length > 0 && (
          <ul className="site-search-hits">
            {shown.hits.map(hit => (
              <li key={hit.url} className="site-search-hit">
                <a href={hit.url} className="focus-ring">
                  <span className="site-search-hit-title">
                    {hit.title}
                    {hit.kind && (
                      <span className="site-search-hit-kind">{hit.kind}</span>
                    )}
                  </span>
                  <span className="site-search-hit-excerpt">
                    {hit.excerpt.map((part, at) =>
                      part.marked ? (
                        <mark key={at}>{part.text}</mark>
                      ) : (
                        <span key={at}>{part.text}</span>
                      ),
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
