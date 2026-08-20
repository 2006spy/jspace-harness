# Catalog deployment

The DSH Community Market requires a same-origin HTTPS JSON manifest and
`/v1/plugins` endpoint. GitHub repository pages and raw URLs are not package
install targets, and static hosting must preserve `application/json` for the
extensionless `/v1/plugins` route.

## Cloudflare Worker

1. Log in with an account that can deploy a Worker:

   ```text
   npx wrangler login
   ```

2. Deploy from the repository root:

   ```text
   npx wrangler deploy
   ```

3. Copy the deployed Worker URL and add `/catalog-source.json` in DSH Plugin
   Market → Sources. The manifest generates an endpoint under the same origin.

The worker implements `q`, repeated `category`, `cursor`, and `limit` query
inputs and returns JSON with the required content type. Update `item`,
`revision`, and `latestVersion` in `worker.mjs` for every npm release.
