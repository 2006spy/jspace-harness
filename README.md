# J-Space Harness

`@2006spy/dsh-jspace-harness` packages the J-Space Cognition Suite as a
DeepSeek Harness agent preset. It uses Harness-native scoped prompt sections,
per-agent state, cache-stable turn checkpoints, and durable V3.6/Harness
verification rather than provider-payload mutation.

## Install

The recommended path is the DSH Plugin Market (dshmarket v1):

- Publish the npm package (`npm publish` from this repo) at the exact stable
  version listed in the catalog entry.
- The package is a DSH bundle (`dsh.bundle.patch` → `cordis.patch.yml`): the
  managed installer mounts `@2006spy/dsh-jspace-harness`, and `index.js`
  copies `preset/` into `$DSH_HOME/.agent-presets/jspace-harness` on first
  launch. It deliberately does not overwrite an existing user-owned preset, so
  local customizations remain intact.
- Preview the candidate in DSH Plugin Market, confirm, and restart DSH Desktop.

## Discovery in DSH Plugin Market

The package is discoverable through the market sources that ship with
dshmarket v1:

- **DSH 1024Store (auto-collected).** The 1024Store pipeline scans GitHub for
  repositories carrying the `dsh-plugin` topic and validates the default-branch
  tree: `package.json` must exist, declare `dsh.bundle.patch`, and the patch
  file must exist in the same tree. This repository already satisfies those
  checks. Once the npm package is published with a matching repository
  backlink, the catalog entry becomes installable through the managed path.
  See https://github.com/imsai-sh/awesome-deepseek-harness-plugins.
- **Custom standard source (deployable).** Deploy `market/worker.mjs` and
  register `https://<worker>/catalog-source.json` in Plugin Market → Sources.
  The Worker serves a same-origin `/v1/plugins` manifest that satisfies the
  standard-source contract. See `market/README.md`.
- **dshfind** is a third-party read-only index; listing there is controlled by
  dshfind, not by this repository.

## Development checks

```text
python preset/skills/j-space/scripts/verify_suite.py
python preset/skills/j-space/scripts/verify_harness.py
node --check index.js
node --check preset/j-space.mjs
npm pack --dry-run
```

## Market catalog

Deploy `market/worker.mjs` with `npx wrangler deploy`, then register the resulting `https://<worker>/catalog-source.json` in DSH Community Market. The Worker returns same-origin JSON at `/v1/plugins`; GitHub alone is the repository backlink, not an install target. See `market/README.md`.

## Attribution

The bundled J-Space skill derives from J-Space Cognition Suite V3.6. See
`THIRD_PARTY_NOTICES.md` and `LICENSE`.

