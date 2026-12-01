# Architecture Decision Records

Short records of significant decisions — the context, the decision, and its
consequences. One file per decision, numbered.

**An ADR's reasoning is immutable; its factual claims are not.** A statement
about how the site is arranged is corrected in place when it stops being true. A
_decision_ that no longer holds is superseded by a new record, never edited away.

Format: [Michael Nygard's ADR template](https://github.com/joelparkerhenderson/architecture-decision-record),
with the headers entifix uses.

## Headers

```
- Status: Proposed | Accepted | Superseded by [ADR 00XX](…)
- Date: <YYYY-MM-DD>
- Area: platform | data | i18n | ui | hosting
- Read when: <the symptom that should send a reader here>
```

`- Read when:` names the **symptom**, not the subject: a line naming the subject
gets skipped, one naming the symptom gets read.

## Correcting a record

- **Fix** — the record asserts something now false. Correct it where it stands.
- **Clarify** — the reasoning holds and the wording misleads. Rewrite in place.
- **Supersede** — the _decision_ no longer holds. A new record, with a pointer
  forward in the old one and its text kept. Supersession is symmetric: both
  records say so.

An accepted record edited in place gains a line, so every edit is greppable:

```
- Revised: <date> by [#issue or ADR] — <what changed, in one clause>
```

## The records

- [0001](0001-next-static-export-on-s3.md) — **A Next static export served from S3.** Read when reaching for a server feature — `headers()`, cookies, a proxy, a route handler — or wondering why this is Next rather than Vite.
- [0002](0002-a-static-adapter-behind-the-repository-port.md) — **A static adapter behind entifix's repository port.** Read when loading content, or tempted to import `@entifix/testing-unit` outside a spec.
- [0003](0003-build-time-pages-and-browser-queries.md) — **Pages render at build; interactive parts query in the browser.** Read when a component needs data, or a page's client bundle grew.
- [0004](0004-nx-workspace-and-package-layout.md) — **An Nx workspace: app, domain, static adapter, content.** Read when adding a package or an import between two, or putting an entity class somewhere.
- [0005](0005-two-locales-and-localized-content.md) — **English and Spanish, with localized content fields.** Read when adding copy or content, or when a translation is missing.
- [0006](0006-tailwind-and-entifix-style.md) — **Tailwind v4 and everything `@entifix/style` involves.** Read when styling anything, or when a primitive renders unstyled.
- [0007](0007-hosting-deferred-build-host-neutral.md) — **Hosting is deferred; the build stays host-neutral.** Read when a URL works in `next dev` but not in the export, or when choosing where the site is served from.
- [0008](0008-a-landing-page-of-five-static-sections.md) — **A landing page of five static sections.** Read when adding or reordering a landing section, or when the in-page nav or the language switch loses its place.
- [0009](0009-a-radar-laid-out-at-build-time.md) — **The radar's maths is ported, and it runs at build time.** Read when the radar's blips moved between two builds, or a radar library is proposed.
- [0010](0010-content-checked-from-entity-metadata.md) — **Content is checked from entity metadata, and every package ships `dist`.** Read when a record fails `next build`, a member should be translated, a filter over a list matches nothing, or a package's code reaches the app as source.
- [0011](0011-a-moving-hero-a-revealing-nav-and-a-blue-theme.md) — **A moving hero, a revealing nav and a blue theme.** Read when the hero's motion or the nav's reveal misbehaves with scripting off or reduced motion, a first visit paints a theme you did not expect, or a printed CV comes out dark.
- [0012](0012-the-cv-as-a-paper-sheet.md) — **The CV as a paper sheet, in variants and two modes.** Read when a CV page spills onto a second page, an applicant tracking system reads the PDF wrong, a variant shows the wrong bullets, or a CV URL 404s under `serve-out`.
- [0013](0013-cloudfront-over-a-private-bucket-defined-in-pulumi.md) — **CloudFront over a private bucket, defined in Pulumi, released on every merge.** Read when a URL answers differently on `herbercolop.dev` than under `serve-out`, a deploy shipped stale HTML, a merge to `main` did not deploy, or an infrastructure change is being made by hand in the console.
- [0014](0014-a-personal-radar.md) — **A personal radar: rings for one person, editions in content, filtering over placed blips.** Read when a blip shows the wrong movement, a ring's meaning is questioned, a technology needs its own page, or the radar's filter is about to query in the browser.
- [0015](0015-customizing-the-cv-in-the-browser.md) — **Customizing the CV in the browser: the URL holds what is hidden, a stylesheet hides it.** Read when a customized CV flashes its hidden parts on load, loses a choice on reload, in print or after switching reading, or the customizer is about to query content in the browser.
- [0016](0016-entifix-queries-run-in-the-browser-too.md) — **entifix queries run in the browser too: one use case, two repositories.** Read when a filter or a list in the browser needs data, a page's scripts grew past its budget, a filtered view disagrees with the page it filters, or code is about to move into entifix.
- [0017](0017-a-blog-of-markdown-posts-on-entities.md) — **A blog of Markdown posts on entities.** Read when adding or editing a post, a post fails `next build`, a draft appears in the export, a post's image or link breaks, or the blog's filter shows the wrong posts.
- [0018](0018-the-incubator-owns-content-mechanics.md) — **The incubator owns content mechanics; the app declares sources and rules.** Read when a loader builds an id → record map or casts a link, a new entity needs a source, a content rule is about to be written by hand, a page's filter is about to be wired again, or code is about to move into entifix.
- [0019](0019-layered-packages-domain-content-incubator-implementation.md) — **Layered packages: domain, content, entifix-incubator, implementation.** Read when a file is about to be added and it is not obvious which package it belongs in, a component is about to load content or read a site class it does not own, a page's filter needs its data, a boundary lint error names `layer:implementation`, or code is about to move into entifix.
- [0020](0020-project-pages-and-adrs-as-content.md) — **Project pages, and decision records as content.** Read when a record in `docs/adr` changed and the site still shows the old one, the conventions spec says the ADR copies drift, a project's page is about to show something its repository does not have, a record fails `next build`, or a Spanish reader asks why the records are in English.
- [0021](0021-a-changelog-committed-by-the-release.md) — **A changelog committed by the release.** Read when `CHANGELOG.md` is missing a release or disagrees with its GitHub Release, the release job cannot push to `main`, a deploy shipped a commit that is not the squash commit, or `main` gained a `chore: release` commit nobody wrote.
- [0022](0022-architecture-views-as-content.md) — **A project's architecture and layers, drawn from content.** Read when a project's Architecture or Structure section shows a part, a line, a step or a package its repository does not have, a scenario lights a line the hexagon does not draw, a package's box has an empty panel, `next build` fails on `architecture-nodes.json`, `scenario-steps.json` or `layer-packages.json`, a project page throws "Entity not found", or someone asks why a project's file tree is gone.
- [0023](0023-the-delivery-pipeline-on-the-project-page.md) — **The delivery pipeline, drawn on the project page.** Read when a workflow in `.github/workflows` or a git hook gained, lost or rewired a job and the conventions spec fails on "the pipeline drawn on the project page", the project page's Delivery section shows a job the repository does not run, the release decision on it disagrees with what a release did, or someone asks where the page gets the current version.
- [0024](0024-content-read-through-entifix-ports.md) — **Content is read through entifix's ports, not the static adapter.** Read when a use case is about to take the static adapter's types, content is about to come from somewhere other than the JSON files, `loadAll` asks a repository for a page of `Number.MAX_SAFE_INTEGER` records, a filter in the browser answers differently from the page it filters, or code is about to move into entifix.
- [0025](0025-entifix-0-23-takes-the-content-mechanics-back.md) — **entifix 0.23 takes the content mechanics back.** Read when a record fails `next build` with `InvalidRecords`, a member should be translated, a data file carries a member or a record it should not, an entifix bump fails `pnpm install` on a patch, a page ships Effect it did not before, a header menu opens under the CV's toolbar, or code is about to move into entifix.
- [0026](0026-entifix-is-proven-here-before-it-is-released.md) — **entifix is proven here before it is released.** Read when this site needs an entifix change, a commit is refused for "unreleased entifix", `.entifix/` appears in the tree, an entifix release is about to be cut for one fix, or a build against a local entifix seems to come from the cache.
- [0027](0027-typescript-7-waits-for-its-api.md) — **TypeScript 7 waits for its API.** Read when about to move the workspace to TypeScript 7, `nx` fails with `tsModule.readConfigFile is not a function`, `typescript-eslint` warns about an unsupported TypeScript version, or the type check feels slow enough to want the native compiler.
- [0028](0028-every-page-is-held-to-wcag-2-2-aa.md) — **Every page is held to WCAG 2.2 AA.** Read when `a11y.spec.ts` fails, adding a page or a layout, giving a control an `aria-label`, styling a focus state, adding an animation, or a code block's colours change.
- [0029](0029-search-is-a-static-index.md) — **Search is a static index.** Read when a page should be found by search, or should not be, the search dialog answers in the wrong language, `/pagefind/` is missing from a deploy, or about to add a search service.
