const item = {
  id: '2006spy/dsh-jspace-harness',
  name: '@spy2006/dsh-jspace-harness',
  displayName: 'J-Space Harness',
  summary: 'Harness-native J-Space cognition preset with scoped prompt control, cache-stable ledger boundaries, and V3.6 verification.',
  homepage: 'https://github.com/2006spy/jspace-harness',
  latestVersion: '0.1.1',
  license: 'Apache-2.0',
  categories: ['agent-preset', 'productivity'],
  keywords: ['j-space', 'agent-preset', 'cognition', 'verification'],
  repository: { url: 'https://github.com/2006spy/jspace-harness' },
  package: { registry: 'npm', name: '@spy2006/dsh-jspace-harness' },
  publisher: { name: '2006spy', url: 'https://github.com/2006spy' },
  capabilities: {
    required: ['agent.preset'],
    optional: ['system.prompt', 'session.lifecycle'],
  },
  compatibility: {
    apiVersion: '1.x',
    hosts: ['dsh>=0.1.0-rc.7'],
  },
  updatedAt: '2026-01-01T00:00:00Z',
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  })
}

function manifest(origin) {
  return {
    manifestVersion: '1.0.0',
    providerId: 'io.github.2006spy.jspace-harness',
    name: '2006spy J-Space Harness Catalog',
    description: 'Catalog metadata for the Harness-native J-Space preset package.',
    homepage: 'https://github.com/2006spy/jspace-harness',
    attribution: {
      name: '2006spy',
      url: 'https://github.com/2006spy',
    },
    transport: {
      kind: 'https-json',
      endpoint: `${origin}/v1/plugins`,
      method: 'GET',
    },
    query: {
      supported: ['q', 'category', 'cursor', 'limit'],
      defaultLimit: 50,
      maxLimit: 50,
      sorts: [],
    },
  }
}

export default {
  fetch(request) {
    const url = new URL(request.url)
    if (request.method !== 'GET') return json({ error: 'method not allowed' }, 405)
    if (url.pathname === '/catalog-source.json') return json(manifest(url.origin))
    if (url.pathname !== '/v1/plugins') return json({ error: 'not found' }, 404)

    const query = url.searchParams.get('q')?.trim().toLowerCase()
    const categories = new Set(url.searchParams.getAll('category'))
    const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || 50), 1), 50)
    const matchesQuery = query === undefined || query === '' || [item.id, item.name, item.displayName, item.summary, ...item.keywords]
      .some((value) => value.toLowerCase().includes(query))
    const matchesCategory = categories.size === 0 || item.categories.some((category) => categories.has(category))
    const items = matchesQuery && matchesCategory ? [item].slice(0, limit) : []
    return json({
      schemaVersion: '1.0.0',
      generatedAt: '2026-01-01T00:00:00Z',
      revision: '0.1.1',
      items,
      page: { total: items.length },
    })
  },
}
