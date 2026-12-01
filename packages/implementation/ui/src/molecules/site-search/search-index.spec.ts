import { describe, expect, it } from 'vitest';

import {
  excerptParts,
  loadSearchIndex,
  MAX_HITS,
  type SearchIndex,
  searchIndex,
} from './search-index.js';

/** A module Node can import, standing in for the export's `pagefind.js`. */
const moduleUrl = (source: string) =>
  // The loader appends `pagefind.js`; the trailing comment swallows it.
  `data:text/javascript,${encodeURIComponent(source)}//`;

const fakeIndex = (
  records: {
    url: string;
    excerpt: string;
    meta: Record<string, string | undefined>;
  }[],
): SearchIndex => ({
  search: () =>
    Promise.resolve({
      results: records.map(record => ({ data: () => Promise.resolve(record) })),
    }),
});

describe('excerptParts', () => {
  it('splits an excerpt on its marks, decoding the text', () => {
    expect(
      excerptParts(
        'Use <mark>React</mark> &amp; <mark>RxJS</mark> &lt;together&gt; &#39;well&#39;&nbsp;&copy;',
      ),
    ).toEqual([
      { text: 'Use ', marked: false },
      { text: 'React', marked: true },
      { text: ' & ', marked: false },
      { text: 'RxJS', marked: true },
      { text: ` <together> 'well'\u00a0&copy;`, marked: false },
    ]);
  });

  it('keeps no markup but the marks', () => {
    expect(excerptParts('a <b>bold</b> <mark>x</mark>')).toEqual([
      { text: 'a bold ', marked: false },
      { text: 'x', marked: true },
    ]);
  });
});

describe('searchIndex', () => {
  it('answers the first hits, titled, with their kind', async () => {
    const records = Array.from({ length: MAX_HITS + 2 }, (_, at) => ({
      url: `/en/blog/${String(at)}/`,
      excerpt: `<mark>q</mark> ${String(at)}`,
      meta: { title: `Post &amp; ${String(at)}`, kind: 'Post' },
    }));
    const hits = await searchIndex(fakeIndex(records), 'q');
    expect(hits).toHaveLength(MAX_HITS);
    expect(hits[0]).toEqual({
      url: '/en/blog/0/',
      title: 'Post & 0',
      kind: 'Post',
      excerpt: [
        { text: 'q', marked: true },
        { text: ' 0', marked: false },
      ],
    });
  });

  it('names a page with no title by its address', async () => {
    const [hit] = await searchIndex(
      fakeIndex([{ url: '/en/x/', excerpt: '', meta: {} }]),
      'q',
    );
    expect(hit?.title).toBe('/en/x/');
    expect(hit?.kind).toBeUndefined();
  });
});

describe('loadSearchIndex', () => {
  it('loads the module from the index and runs its init', async () => {
    const index = await loadSearchIndex(
      moduleUrl(
        'let ready = false; export const init = async () => { ready = true; };' +
          'export const search = async () => ({ results: [], ready });',
      ),
    );
    expect(await index.search('q')).toEqual({ results: [], ready: true });
  });

  it('takes a module with no init as it is', async () => {
    const index = await loadSearchIndex(
      moduleUrl('export const search = async () => ({ results: [] });'),
    );
    expect(await index.search('q')).toEqual({ results: [] });
  });
});
