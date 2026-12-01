# 28. Every page is held to WCAG 2.2 AA

- Status: Accepted
- Date: 2026-11-30
- Area: ui
- Read when: `a11y.spec.ts` fails, adding a page or a layout, giving a control an `aria-label`, styling a focus state, adding an animation, or a code block's colours change

## Context

Accessibility was held up only by `eslint-plugin-jsx-a11y` and by habit. Lint
sees markup one file at a time. It cannot see a colour against the background
it ends up on, a focus ring drawn on a card rather than on its link, or a link
row that wraps on the Spanish CV and puts two targets 20px apart. The first
run of a real check over the export found all of these:

- **Contrast**: Shiki's `github-dark` comments (`#6a737d` on `#24292e`, 3.04:1)
  on every post and record that shows code.
- **A name that hides its label**: the personal channels and the spooky page's
  ghosts carried an `aria-label` that did not contain the words on the
  button ("Instagram: herbercolop" over "Instagram herbercolop"), so voice
  control could not reach them by what they say.
- **Something interactive inside an image**: the radar's SVG was `role="img"`
  and held its blips' links. They were hidden and out of the tab order, but
  they were still links.
- **Target spacing**: the ATS CV's contact row wraps in Spanish, and 1mm
  between rows left 20px between links.
- **No visible focus**: a node in the layer, hexagon and pipeline diagrams
  showed focus only with the stroke colour it also has when active. So after a
  pointer had chosen a node, focus on it changed nothing.
- **Timing**: a page checked as it loads is checked mid-fade. The hero's
  entrance gave 1.74:1 for half a second.

## Decision

### 1. `a11y.spec.ts` gates the export

It runs in `myself-app-e2e`, against the export as a bucket serves it, after
fonts load and every finite animation finishes:

- **axe on every page the export writes**, in the default theme, tagged WCAG
  2.0–2.2 A and AA. The spec walks `apps/myself-app/out`, so a new page is
  checked without being listed.
- **axe on one page per layout in `light` and `dark`**. A palette is CSS over
  the same markup, so one page per layout finds its contrast failures. The
  shared pages under `/for/` have a look of their own and no theme.
- **A keyboard walk per layout.** Every Tab stop must be on screen, and the
  viewport must look different with focus than without it. Comparing pixels
  accepts any indicator: the control's outline, a ring on the card its link
  stretches over, a thicker stroke. It refuses an indicator that is not
  there, whatever the CSS claims.
- **Reduced motion per layout**: nothing loops once the visitor asks the page
  to hold still.

There is no baseline file and no exception list. A finding is fixed. A rule
that cannot hold here is argued out in this record.

### 2. What the first run changed

- Code blocks use `github-light-default` and `github-dark-default`, whose
  comments clear 4.5:1.
- A control is named by its visible text. The channel links and the ghost
  buttons lost their `aria-label`. A ghost's verb ("Look at") is
  screen-reader text in front of the name the visitor sees.
- The radar's SVG is a labelled `group`. The legend is still the keyboard and
  screen-reader path to the blips.
- `.cv-contact` rows are 2mm apart.
- A focused diagram node draws its stroke at 3px instead of 1.5px.

## Consequences

- The e2e run grows by about 350 page checks, under a minute on eight
  workers.
- `jsx-a11y` stays in lint. ESLint 10's Nx migration wanted to remove it, and
  the workspace kept it (see the Nx 24 commit).
- A new layout should be added to `TEMPLATES` so that the theme, keyboard and
  motion checks reach it. Every page gets axe without being listed.
