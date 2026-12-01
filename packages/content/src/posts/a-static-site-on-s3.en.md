:::lead
This site is a folder of files. Serving a folder of files well — privately, over HTTPS, with the right caching and real redirects — took a CDN, a small function at the edge, a certificate and about two hundred lines of Pulumi. Every pull request previews them, and every release applies them.
:::

## Why not the bucket's website endpoint

S3 can serve a static site on its own, and for a while the plan was exactly that. It has two costs: the bucket has to be public, and it speaks plain HTTP. So the bucket is private, and CloudFront reads it through Origin Access Control: the bucket policy lets one distribution read and list, and nobody else.

:::tip
Grant `s3:ListBucket` as well as `s3:GetObject`. Without listing, a missing key answers 403, and the only way to show a 404 page is to map every 403 to it — which also hides a real permission error.
:::

## What the website endpoint did for free

A static export writes `/en/cv/` as `en/cv/index.html`. The website endpoint served that index by itself; a private bucket behind CloudFront does not. A CloudFront Function on viewer request does it instead: `path/` is served `path/index.html`, a path with no extension answers a 301 to `path/`, and `www` answers a 301 to the apex.

The same rules live in a forty-line Node server that the end-to-end tests run against, so a route that only works with a server behind it fails in a pull request rather than in production.

## Caching that never serves a stale page

Every object gets its own `Cache-Control` at upload:

- `_next/static/*` is content-hashed, so it is immutable for a year, and a deploy never deletes it: an HTML page still cached in someone's browser may ask for it.
- Everything else revalidates in the browser every time, and stays at the edge until the deploy invalidates `/*`.

## Infrastructure as reviewed code

The stack is a TypeScript project in the same Nx workspace, linted, type-checked and unit-tested at the same 100% coverage gate as the site, against Pulumi's mocks. State lives in an S3 backend with secrets under KMS, and the stack pins its AWS account so credentials for another one fail instead of deploying there.

- **Every pull request runs `pulumi preview`** under a read-only role, through GitHub's OIDC: no stored keys.
- **Every merge to `main` may release.** semantic-release reads the squash commit: a `feat` or a `fix` tags a version, then `pulumi up`, then the export is built, synced and invalidated. A `docs` or `chore` merge deploys nothing.

:::aside
The domain and its hosted zone are not in the stack. The stack looks the zone up, so no `pulumi destroy` can take the domain with it.
:::
