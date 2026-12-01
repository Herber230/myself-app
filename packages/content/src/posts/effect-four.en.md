:::lead
entifix runs on Effect, and moved to Effect 4 in its 0.2 line. On a server that is a question of APIs. In the browser of a static site it is a question of kilobytes, and the honest answer turned out to be less about the version than about which pages ship Effect at all.
:::

## What moved

Effect 4 renamed and reshaped much of what entifix is built on: services are classes declared with `Context.Service`, `Schema` changed its surface, and a failure is a typed value with a family and a category rather than a thrown error. entifix took all of it in one breaking release, and its consumers followed: r10c's services, and this site.

:::note
A breaking change in a framework still at `0.x` rides the minor version. The migration was 0.1 → 0.2, and every package moved together.
:::

## What it cost this site

The site reads its content through entifix at build time, so most pages never needed Effect in the browser. Two places did:

- **The pages that filter.** The radar and the blog run entifix's `load` use case in the browser. With entifix 0.23 a repository's failures became typed values on Effect's `Schema`, and the static repository raises them there: +39 KB gzipped on each page.
- **Every page, by accident.** entifix's theme provider copied each theme choice to a preferences store whose default implementation imports Effect. Nothing ever read that copy back, but every page paid for it: about 100 KB gzipped on a page that otherwise ships none of entifix.

For a while a pinned patch kept the second one out. On 2026-11-30 the fix went upstream: the theme now writes to a plain callback that only a mounted preferences provider supplies, and a test in entifix walks the primitives entry's module graph and fails on any import of `effect`.

| Page   | With the leak | Without  |
| ------ | ------------- | -------- |
| `/en/` | 306.8 KB      | 206.3 KB |

:::warning
`optimizePackageImports` does not save you from a barrel's side effects. A single `Stack` imported from a barrel once put every client module of that barrel on the page, and Effect with them. Import client controls from a module that is itself a client module.
:::

## What is left to measure

This post is a draft, and its last section is the one it was meant to be about: what Effect 4 itself saves over Effect 3 in a browser bundle, measured the way every other figure here is — the scripts a page actually loads, gzipped and summed. That needs a build of the same pages on both versions, which no longer exists side by side.
