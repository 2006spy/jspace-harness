# Catalog deployment

The DSH Community Market requires a same-origin HTTPS JSON manifest and a
`/v1/plugins` endpoint whose path ends in `/v1/plugins`. GitHub repository
pages and raw URLs are not install targets, and static GitHub Pages hosting
cannot guarantee `application/json` for an extensionless `/v1/plugins` route,
so this package exposes its catalog through a Cloudflare Worker instead.

## Cloudflare Worker (the supported standard source)

1. Log in with an account that can deploy a Worker:

   ```text
   npx wrangler login
   ```

2. Deploy from the repository root:

   ```text
   npx wrangler deploy
   ```

3. Copy the deployed Worker URL and add `https://<worker>/catalog-source.json`
   in DSH Plugin Market → Sources. The Worker serves a generated manifest whose
   `transport.endpoint` is `${origin}/v1/plugins` under the same origin, which
   satisfies the standard-source contract (same origin, HTTPS, path suffix,
   JSON media type).

The worker implements `q`, repeated `category`, `cursor`, and `limit` query
inputs and returns JSON with the required content type. Update `item`,
`revision`, and `latestVersion` in `worker.mjs` for every npm release.

## Why no static catalog-source.json / v1/plugins fixtures

Earlier commits shipped static `market/catalog-source.json` and
`market/v1/plugins` files. They were removed: the manifest pinned a
`2006spy.github.io` endpoint that cannot guarantee the JSON media type the
market contract requires for an extensionless path, so registering that URL
would fail validation. The Worker above is the supported way to serve this
catalog.
