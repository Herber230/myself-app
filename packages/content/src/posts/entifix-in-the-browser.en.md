:::lead
The [tech radar](/tech-radar/) and this blog filter in the browser with the same entifix use case that `next build` uses to render them. That was not the plan. The plan was to keep entifix out of the browser, and the first measurement agreed.
:::

## The first answer was no

The site is a static export: no server answers a request, so data is read either while `next build` runs or in the browser after the page loads. Most pages only need the first. Before any page used the second, I measured what it would cost: Effect, `@entifix/core`, `@entifix/business` and a static adapter, loaded by one client component that rebuilt the repositories from `/data/*.json` and ran the `load` use case.

| Page              | Without  | With     | Change   |
| ----------------- | -------- | -------- | -------- |
| `/en/tech-radar/` | 217.2 KB | 295.6 KB | +78.3 KB |

Seventy-eight kilobytes to filter twenty records that were already in the HTML. The radar's filter became about 120 hand-written lines instead: parse the URL, serialize it, match a blip.

## Then the blog needed the same filter

Posts filter by tag, technology, year and text. That was a second copy of those 120 lines, and a second spec to keep it honest. And this site exists to show entifix working. A filter that goes around entifix shows the opposite.

So the decision changed, on the two pages that filter, for maintainability over bytes:

- **A filter is a load request**, not a matching function. The build asks the site's repositories; the browser asks a repository built from the same `/data/<entity>.json` files, which the build writes through the same use case. The two cannot disagree.
- **The URL declares its parameters**: each one names the values it accepts and the condition it becomes (`?tag=a&tag=b&q=text`).
- **The static HTML stays the unfiltered page.** Without scripting, and for a search engine, the whole list is there.

:::note
Two of Mongo's rules live in the static adapter, so a filter written here means the same against a real backend later: a property can be a dotted path (`name.es`), and `like` ignores case and accents.
:::

## What it costs now

Every page's scripts are held to a budget by an end-to-end test that gzips what the page actually loads. On 2026-11-30 the radar loads 244.0 KB and the blog 242.3 KB; the landing page, which filters nothing, loads 169.2 KB and carries no entifix at all. The test fails if it ever does.

:::aside
Those figures dropped by about 44 KB that same day, and not because of anything here: entifix's theme provider stopped pulling Effect onto every page. That is its own story.
:::

The seam that made this cheap was there from the start: the JSON files cost the browser nothing until a page asks for them. When this site gets a backend, the browser's repository becomes a REST adapter, and the filter does not change.
