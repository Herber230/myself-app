:::lead
Every project in this site, and every package in entifix, fails its tests below 100% coverage: statements, branches, functions and lines. The gate is not the interesting part. Where it runs, and what it does to how code gets written, is.
:::

## On the machine that wrote the code

Coverage is collected on every test run, not only in CI. A threshold that only CI checks fails in a pull request, an hour after the code was written, in front of a reviewer. Here it fails in the terminal of the person who just saved the file, while the reason is still in their head.

It costs a second or two per run. That is the whole price.

## What the last 2% finds

The first 98% is the code you meant to test. The last 2% is the branch you did not think of, and it is where the gate earns its keep. While I was writing this site's search, the dialog's coverage sat one branch short. Covering it meant a test that opened search three times in a row before its index had loaded — and the index was fetched three times. A guard fixed it. Nothing else would have found it before a visitor did.

:::note
An uncovered line is a question: what input reaches this? Sometimes the answer is "none", and the line goes. A default parameter no caller omits, a null check on a ref that is always set inside its effect: the gate keeps finding code that exists only to look careful.
:::

## What it changes

- **Code gets shaped to be reachable.** A command takes a context with its process, its output and its clock, so a spec can hand it fakes. That is the same seam a real second implementation would need.
- **A component's coverage comes from its own spec**, never from a page that happens to render it. Every component, template and page renders in a spec beside it, or the gate fails.
- **Exceptions are named, one file at a time, with the reason beside them.** One file here is excluded: it calls `next/font/local`, which only exists inside Next's compiler.

## What it does not promise

A covered line is a line that ran, not a line that is right. The gate says nothing about whether a filter returns the right posts. That is what the assertions are for, and the end-to-end suite above them, which runs the export the way the bucket serves it. Coverage only makes sure nothing hides from them.
