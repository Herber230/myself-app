/**
 * The Pagefind index the build writes beside the export (ADR 0029), as the
 * search dialog reads it: loaded on first use, asked for a query, and its
 * answers turned into plain values the dialog renders — never HTML.
 */

/** What the dialog needs of Pagefind's module. */
export interface SearchIndex {
  search(query: string): Promise<{
    readonly results: readonly {
      readonly data: () => Promise<PagefindRecord>;
    }[];
  }>;
}

interface PagefindRecord {
  readonly url: string;
  readonly excerpt: string;
  readonly meta: Readonly<Record<string, string | undefined>>;
}

/** A piece of an excerpt, and whether it matched the query. */
export interface ExcerptPart {
  readonly text: string;
  readonly marked: boolean;
}

export interface SearchHit {
  readonly url: string;
  readonly title: string;
  /** What the page is — "Post", "Decision" — as the page declared it. */
  readonly kind: string | undefined;
  readonly excerpt: readonly ExcerptPart[];
}

/** How many results the dialog shows; the rest are a narrower query away. */
export const MAX_HITS = 8;

const ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  '#39': "'",
  '#x27': "'",
  nbsp: '\u00a0',
};

const decode = (text: string) =>
  text.replace(/&(#?\w+);/g, (whole, name: string) => ENTITIES[name] ?? whole);

/**
 * Pagefind's excerpt is escaped text with `<mark>` around each match. It is
 * split on those tags and decoded, so the dialog renders text and never
 * injects markup.
 */
export function excerptParts(excerpt: string): ExcerptPart[] {
  return excerpt
    .split(/(<mark>.*?<\/mark>)/)
    .filter(piece => piece !== '')
    .map(piece => {
      const marked = piece.startsWith('<mark>');
      const text = marked ? piece.slice(6, -7) : piece;
      return { text: decode(text.replace(/<[^>]*>/g, '')), marked };
    });
}

/** Pagefind's module, loaded from the export rather than bundled. */
export async function loadSearchIndex(url: string): Promise<SearchIndex> {
  const module = (await import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ /* @vite-ignore */ `${url}pagefind.js`
  )) as SearchIndex & { readonly init?: () => Promise<void> };
  await module.init?.();
  return module;
}

/** The first `MAX_HITS` answers for a query, as the dialog shows them. */
export async function searchIndex(
  index: SearchIndex,
  query: string,
): Promise<SearchHit[]> {
  const { results } = await index.search(query);
  const records = await Promise.all(
    results.slice(0, MAX_HITS).map(result => result.data()),
  );
  return records.map(record => ({
    url: record.url,
    title: decode(record.meta['title'] ?? record.url),
    kind: record.meta['kind'],
    excerpt: excerptParts(record.excerpt),
  }));
}
