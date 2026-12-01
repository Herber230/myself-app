# 29. Search is a static index

- Status: Accepted
- Date: 2026-11-30
- Area: ui
- Read when: a page should be found by search, or should not be, the search dialog answers in the wrong language, `/pagefind/` is missing from a deploy, or about to add a search service

## Context

The site has posts, two projects with their architecture and their decision
records (sixty-one of them, from both repositories), and sixty-three radar
technologies, in two locales. The blog's filter narrows posts by tag,
technology and year (ADR 0016). Nothing searched across kinds, so a visitor
who remembered a word had to know which page held it.

The site is a static export on a private bucket behind CloudFront (ADR 0001,
0013), with no server to ask. entifix's `load` use case runs in the browser
over `/data/*.json`, but those files carry no Markdown bodies (the
`published` views omit them, ADR 0025), and shipping the bodies to every
visitor so that one of them can search would be paying for the many to serve
the few. r10c's documentation site already searches a static export with
Pagefind, whose index is built from the HTML after the build and is fetched
in pieces as a query needs them.

## Decision

- **The build writes a Pagefind index beside the export.** `myself-app:build`
  runs `next build && pagefind --site out --output-subdir pagefind`, and the
  deploy refuses an export without `pagefind/pagefind.js`.
- **What is indexed is declared on the page.** `data-pagefind-body` marks the
  content of a post, a project, a decision record and a radar technology, and
  `data-pagefind-meta="kind:…"` says which, in the page's language. A page
  without the attribute is not indexed: the landing page, the CV, the lists,
  and the shared pages under `/for/`.
- **One index per language.** Pagefind reads `<html lang>`, so a visitor on
  `/es/` searches the Spanish pages. A decision record's body is English on
  both, and it is found from both.
- **The dialog loads nothing until it opens.** `SiteSearch` is a button in the
  bar, opened also by `/` (outside a field) and ⌘K or Ctrl+K. Its first open
  imports `/pagefind/pagefind.js` from the export at run time, past the
  bundler, so no page carries the index in its scripts. An excerpt is split on
  its `<mark>`s and rendered as text, never as HTML.
- **Without scripting there is no button.** Like the theme menu, it renders
  after hydration, because without scripting there is no index to ask.

## Consequences

- The export grows by about 2.4 MB of index files, fetched only by someone who
  searches.
- A new page type is found by search once it marks its content. A new page of
  an existing type needs nothing.
- `search.spec.ts` covers this: the index stays unloaded until the dialog
  opens, each locale answers in its own language, the dialog works from the
  keyboard, a query with no match says so, and the open dialog passes axe in
  each theme.
