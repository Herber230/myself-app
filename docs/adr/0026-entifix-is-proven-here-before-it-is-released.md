# 26. entifix is proven here before it is released

- Status: Accepted
- Date: 2026-11-30
- Area: platform
- Read when: this site needs an entifix change, a commit is refused for "unreleased entifix", `.entifix/` appears in the tree, an entifix release is about to be cut for one fix, or a build against a local entifix seems to come from the cache

## Context

This site needs changes in entifix as often as it consumes it: ADR 0024 and
0025 moved code there and back. The usual path was to change entifix, release
it, bump the catalog here, and find out what the release broke. Each finding
then cost another release. A version that ships only to unblock a commit is a
version every other consumer of entifix has to adopt too.

entifix's `dev-sync` copies a local build over the installed release, so the
site can run against unreleased code. Using it safely needs more than the copy:
a clone this repository owns, a commit guard, a cache key that tells a synced
build from a released one, and a restore that works. r10c had all of that as a
folder of scripts. entifix 0.23.23 published them as `@entifix/swap`
(entifix ADR 0036). The first use was the batch that ships that package
itself: a theme without Effect was synced in here, and this site's whole suite
passed against it before entifix released it.

## Decision

- **`@entifix/swap` is a dev dependency**, at the catalog's entifix version.
  Four scripts run it: `entifix:checkout` clones entifix into `.entifix/`,
  which is gitignored and ignored by ESLint. `entifix:local` syncs and rebuilds
  on save, `entifix:status` says what is installed, and `entifix:registry`
  puts the release back.
- **The pre-commit hook runs `entifix-swap guard`.** It refuses a commit while
  a synced copy is installed, because CI installs the release. With
  `ENTIFIX_DEV_SYNC_OK=1` a commit goes through on purpose.
- **Nx keys every task on `entifix-swap fingerprint`** (`sharedGlobals`). On
  the release the fingerprint prints nothing, so every hash stays as it was.
  On a sync it prints a digest, so a synced build never shares a cache entry
  with a released one.
- **One release per batch.** A batch that needs entifix branches it in
  `.entifix/`, runs this site's whole suite against the sync, fixes what it
  finds on that one branch, and releases once. Then it adopts the release and
  runs the suite again before committing.

## Consequences

- An entifix change is tested by a real consumer before any version carries
  it. The release is the end of the work, not the start of finding out.
- The clone is per checkout. A worktree of this repository gets its own clone.
- `docs/DEVELOPING.md` → "Working on entifix from here" is the how-to.
