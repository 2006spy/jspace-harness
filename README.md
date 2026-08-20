# J-Space Harness

`@2006spy/dsh-jspace-harness` packages the J-Space Cognition Suite as a
DeepSeek Harness agent preset. It uses Harness-native scoped prompt sections,
per-agent state, cache-stable turn checkpoints, and durable V3.6/Harness
verification rather than provider-payload mutation.

## Install

This repository is prepared for the DSH Plugin Market managed-install path.
The package must first be published to npm as the exact stable version listed
in the catalog entry. After publication, add an approved catalog source that
lists the package, preview it in DSH Plugin Market, confirm the package, and
restart DSH Desktop.

The installer copies `preset/` into `$DSH_HOME/.agent-presets/jspace-harness`
on first launch. It deliberately does not overwrite an existing user-owned
preset, so local customizations remain intact.

## Development checks

```text
python preset/skills/j-space/scripts/verify_suite.py
python preset/skills/j-space/scripts/verify_harness.py
node --check index.js
node --check preset/j-space.mjs
npm pack --dry-run
```

## Market catalog

`market/catalog-source.json` and `market/v1/plugins` are standard Market
source fixtures. The source must be deployed through a same-origin HTTPS JSON
endpoint with `application/json` content type before it can be registered in
DSH Community Market. GitHub alone is the repository backlink; it is not an
install target.

## Attribution

The bundled J-Space skill derives from J-Space Cognition Suite V3.6. See
`THIRD_PARTY_NOTICES.md` and `LICENSE`.
